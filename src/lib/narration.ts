/**
 * Voice narration of the About Me introduction. Sources, best first:
 *   1. a pre-recorded file, public/audio/about-<lang>.mp3 (en | km | zh-CN): real duration, seeking and waveform,
 *   2. a voice installed in the visitor's browser (Web Speech API): no duration or seeking exists, so none is shown,
 *   3. a recording that public/audio/narration.json marks as `outdated`: better than silence, and labelled as such.
 * Nothing is sent to a third-party speech service.
 */
import { setNarrating } from './audioFocus'

export type NarrationStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error'

export const RATES = [0.75, 1, 1.25, 1.5] as const
export type Rate = (typeof RATES)[number]

export type Recording = { url: string; outdated: boolean; starts: number[] | null }
export type NarrationSource = { kind: 'recorded'; recording: Recording } | { kind: 'speech'; voice: SpeechSynthesisVoice }

export type NarrationState = {
  status: NarrationStatus
  /** seconds into the recording (recorded audio only) */
  time: number
  /** length of the recording in seconds, once the browser knows it */
  duration: number | null
  /** index of the paragraph being read, only when its timing is really known */
  paragraph: number | null
  /** device voice only: share of each paragraph already spoken (0–1) */
  spoken: number[]
}

export type Narrator = {
  play: () => void
  pause: () => void
  stop: () => void
  restart: () => void
  /** recorded audio only */
  seek: (seconds: number) => void
  setRate: (rate: Rate) => void
  /** current position in seconds, for smooth drawing (recorded audio only) */
  position: () => number
  /** recorded audio only: true while the visitor is still waiting to hear it, even if it has just failed */
  wanted: () => boolean
  destroy: () => void
}

export const initialState: NarrationState = { status: 'idle', time: 0, duration: null, paragraph: null, spoken: [] }

/* ── text ── */

/** A paragraph as it should be spoken: no [BRACKETED PLACEHOLDERS], and dashes become a natural pause. */
export function speakable(paragraph: string) {
  return paragraph
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\s*——\s*/g, '，')
    .replace(/\s+[—–]\s+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Split into sentence-sized chunks (some browsers silently cut long utterances off). */
export function chunkText(text: string, max = 200) {
  // sentence ends: CJK stops anywhere, Latin / Khmer stops only before a space (so "Next.js" stays whole)
  const sentences = text.split(/(?<=[。！？])|(?<=[.!?។])\s+/).filter(Boolean)
  const pieces: string[] = []
  for (let s of sentences) {
    s = s.trim()
    while (s.length > max) {
      const cut = Math.max(s.lastIndexOf(' ', max), s.lastIndexOf('，', max), s.lastIndexOf('、', max), s.lastIndexOf(',', max))
      const at = cut > max * 0.4 ? cut + 1 : max
      pieces.push(s.slice(0, at).trim())
      s = s.slice(at).trim()
    }
    if (s) pieces.push(s)
  }
  const chunks: string[] = []
  for (const p of pieces) {
    const last = chunks[chunks.length - 1]
    if (last && last.length + p.length + 1 <= max) chunks[chunks.length - 1] = `${last} ${p}`
    else chunks.push(p)
  }
  return chunks
}

export type Segment = { text: string; paragraph: number }

/** Chunks that remember which paragraph they came from, so the reader can be followed on screen. */
export const speechSegments = (paragraphs: string[], max = 200): Segment[] =>
  paragraphs.flatMap((p, paragraph) => chunkText(speakable(p), max).map((text) => ({ text, paragraph })))

export function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/* ── choosing a voice ── */

/** macOS joke and legacy voices: technically English or Chinese, but not something to introduce a person with */
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|pipe organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i

/** Best installed voice for a language: natural / enhanced ones first, then the matching region. */
export function pickVoice<V extends Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'default'>>(voices: V[], lang: string): V | null {
  const base = lang.split('-')[0].toLowerCase()
  const tag = (v: V) => v.lang.toLowerCase().replace('_', '-')
  let matches = voices.filter((v) => {
    const l = tag(v)
    return l === lang.toLowerCase() || l.startsWith(base + '-') || l === base || (base === 'zh' && l.startsWith('cmn'))
  })
  // Cantonese and Taiwanese voices are not Mandarin for a zh-CN site
  if (base === 'zh') matches = matches.filter((v) => !/yue|hk|zh-tw|taiwan|cantonese/i.test(`${v.lang} ${v.name}`))
  const serious = matches.filter((v) => !NOVELTY.test(v.name))
  const score = (v: V) =>
    (/natural|neural|premium|enhanced/i.test(v.name) ? 8 : /siri/i.test(v.name) ? 6 : /google|online/i.test(v.name) ? 5 : 0) +
    (tag(v) === lang.toLowerCase() || (base === 'en' && /^en-(us|gb)$/.test(tag(v))) ? 2 : 0) +
    (v.default ? 1 : 0)
  return [...(serious.length ? serious : matches)].sort((a, b) => score(b) - score(a))[0] ?? null
}

const synthesis = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)

/** Browsers fill the voice list asynchronously; wait briefly for it. */
export function voicesReady(): Promise<SpeechSynthesisVoice[]> {
  const synth = synthesis()
  return new Promise((resolve) => {
    if (!synth) return resolve([])
    const have = synth.getVoices()
    if (have.length) return resolve(have)
    const done = () => {
      synth.removeEventListener('voiceschanged', done)
      clearTimeout(timer)
      resolve(synth.getVoices())
    }
    const timer = setTimeout(done, 1200)
    synth.addEventListener('voiceschanged', done)
  })
}

/* ── pre-recorded files ── */

/** One entry of public/audio/narration.json → what is known about the recording of a language. */
export function readManifestEntry(entry: unknown, paragraphs: number): Pick<Recording, 'outdated' | 'starts'> & { version: string } {
  const o = (entry && typeof entry === 'object' ? entry : {}) as { outdated?: unknown; paragraphStarts?: unknown; version?: unknown }
  const outdated = o.outdated === true
  const s = o.paragraphStarts
  const valid =
    Array.isArray(s) && s.length === paragraphs && s.every((x, i) => typeof x === 'number' && Number.isFinite(x) && x >= 0 && (i === 0 || x > (s[i - 1] as number)))
  // timings written for different words would highlight the wrong paragraph
  const version = typeof o.version === 'string' || typeof o.version === 'number' ? String(o.version) : ''
  return { outdated, starts: valid && !outdated ? (s as number[]) : null, version }
}

/** The paragraph being read at `time`, given where each one starts. */
export function paragraphAt(starts: number[], time: number) {
  let at: number | null = null
  for (let i = 0; i < starts.length; i++) if (time + 0.05 >= starts[i]) at = i
  return at
}

const base = () => `${import.meta.env.BASE_URL}audio/`
const LOOKUP_TIMEOUT = 8_000
const recordings = new Map<string, Recording | null>()

/** Is there a recording for this language? Only definite answers are cached, so a network hiccup can be retried. */
export async function findRecording(lang: string, paragraphs: number): Promise<Recording | null> {
  const known = recordings.get(lang)
  if (known !== undefined) return known
  const url = `${base()}about-${lang}.mp3`
  try {
    const head = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(LOOKUP_TIMEOUT) })
    // dev servers answer 200 + the app's HTML for a missing file, so check the type
    if (!head.ok || !(head.headers.get('content-type') ?? '').startsWith('audio')) {
      if (head.status < 500) recordings.set(lang, null)
      return null
    }
  } catch {
    return null
  }
  const manifest = await fetch(`${base()}narration.json`, { signal: AbortSignal.timeout(LOOKUP_TIMEOUT) })
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, unknown>>) : null))
    .catch(() => null)
  const { version, ...about } = readManifestEntry(manifest?.[lang], paragraphs)
  // a new `version` in the manifest gets past the week-long browser cache of a replaced file
  const found = { url: version ? `${url}?v=${encodeURIComponent(version)}` : url, ...about }
  recordings.set(lang, found)
  return found
}

export function chooseSource(recording: Recording | null, voice: SpeechSynthesisVoice | null): NarrationSource | null {
  if (recording && !recording.outdated) return { kind: 'recorded', recording }
  if (voice) return { kind: 'speech', voice }
  return recording ? { kind: 'recorded', recording } : null
}

export async function findSources(lang: string, paragraphs: number) {
  const [recording, voices] = await Promise.all([findRecording(lang, paragraphs), voicesReady()])
  return { recording, voice: pickVoice(voices, lang) }
}

/* ── playback ── */

/** only one narration can ever be audible */
let active: Narrator | null = null

function channel(onState: (s: NarrationState) => void, first: NarrationState) {
  let state = first
  let me: Narrator | null = null
  return {
    get: () => state,
    emit(patch: Partial<NarrationState>) {
      state = { ...state, ...patch }
      if (active === me) setNarrating(state.status === 'playing')
      onState(state)
    },
    bind(n: Narrator) {
      me = n
    },
    claim() {
      if (active && active !== me) active.stop()
      active = me
    },
    release() {
      if (active !== me) return
      active = null
      setNarrating(false)
    },
  }
}

/** how long a recording may keep the visitor waiting without any new data before it counts as failed */
const STALL_TIMEOUT = 12_000

export function createRecordedNarrator(recording: Recording, onState: (s: NarrationState) => void, rate: Rate): Narrator {
  const audio = new Audio()
  audio.preload = 'metadata'
  audio.defaultPlaybackRate = rate
  audio.playbackRate = rate
  const ch = channel(onState, initialState)
  const reading = (t: number) => (recording.starts ? paragraphAt(recording.starts, t) : null)
  const busy = () => ch.get().status === 'playing' || ch.get().status === 'loading'
  let wanted = false
  let stall: ReturnType<typeof setTimeout> | undefined
  const failed = () => ch.emit({ status: 'error', paragraph: null })
  /** (re)start the patience timer; a request that hangs never raises an error of its own */
  const watch = () => {
    clearTimeout(stall)
    stall = setTimeout(() => {
      if (ch.get().status !== 'loading') return
      failed()
      audio.pause()
    }, STALL_TIMEOUT)
  }

  const onDuration = () => Number.isFinite(audio.duration) && audio.duration > 0 && ch.emit({ duration: audio.duration })
  audio.onloadedmetadata = onDuration
  audio.ondurationchange = onDuration
  audio.onplaying = () => ch.emit({ status: 'playing', time: audio.currentTime, paragraph: reading(audio.currentTime) })
  audio.onwaiting = () => {
    if (ch.get().status !== 'playing') return
    ch.emit({ status: 'loading' })
    watch()
  }
  audio.onprogress = () => ch.get().status === 'loading' && watch() // slow, but still arriving
  // also covers pauses the page did not ask for (headphones removed, media keys, a phone call)
  audio.onpause = () => {
    // the event arrives late: after a restart the audio is already playing again
    if (!audio.paused || audio.ended || !busy()) return
    wanted = false
    ch.emit({ status: 'paused', time: audio.currentTime })
  }
  audio.ontimeupdate = () => {
    if (busy() || ch.get().status === 'paused') ch.emit({ time: audio.currentTime, paragraph: reading(audio.currentTime) })
  }
  audio.onended = () => {
    wanted = false
    ch.emit({ status: 'ended', time: audio.duration || audio.currentTime, paragraph: null })
  }
  audio.onerror = failed
  audio.src = recording.url

  const play = () => {
    ch.claim()
    if (ch.get().status === 'error') audio.load()
    if (ch.get().status === 'ended') audio.currentTime = 0
    wanted = true
    ch.emit({ status: 'loading' })
    watch()
    audio.play().catch((e: Error) => {
      if (e.name === 'AbortError') return // paused or replaced before it could start
      if (e.name !== 'NotAllowedError') return failed()
      wanted = false // the browser wants a fresh tap
      ch.emit({ status: 'paused' })
    })
  }
  const pause = () => {
    if (!busy()) return
    wanted = false
    ch.emit({ status: 'paused', time: audio.currentTime })
    audio.pause()
  }
  const stop = () => {
    wanted = false
    ch.emit({ status: 'idle', time: 0, paragraph: null })
    audio.pause()
    if (audio.readyState > 0) audio.currentTime = 0
  }
  const narrator: Narrator = {
    play,
    pause,
    stop,
    restart() {
      stop()
      play()
    },
    seek(seconds) {
      const length = ch.get().duration
      if (length === null) return
      const t = Math.min(length, Math.max(0, seconds))
      audio.currentTime = t
      const status = ch.get().status
      ch.emit({ time: t, status: status === 'ended' || status === 'idle' ? 'paused' : status, paragraph: reading(t) })
    },
    setRate(r) {
      audio.defaultPlaybackRate = r
      audio.playbackRate = r
    },
    position: () => audio.currentTime,
    wanted: () => wanted,
    destroy() {
      clearTimeout(stall)
      audio.onloadedmetadata = audio.ondurationchange = audio.onplaying = audio.onwaiting = audio.onprogress = audio.onpause = audio.ontimeupdate = audio.onended = audio.onerror = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      ch.release()
    },
  }
  ch.bind(narrator)
  return narrator
}

/** keep a reference — some browsers garbage-collect an utterance before its end event fires */
const alive = new Set<SpeechSynthesisUtterance>()
const PARAGRAPH_PAUSE = 340
const START_TIMEOUT = 10_000

export function createSpeechNarrator(segments: Segment[], paragraphs: number, voice: SpeechSynthesisVoice, onState: (s: NarrationState) => void, initialRate: Rate): Narrator {
  const synth = synthesis()!
  const totals = Array<number>(paragraphs).fill(0)
  segments.forEach((s) => (totals[s.paragraph] += s.text.length))
  const none = () => totals.map(() => 0)
  const ch = channel(onState, { ...initialState, spoken: none() })

  let index = 0
  let offset = 0 // characters of the current segment already heard
  let rate: number = initialRate
  let generation = 0
  let gap: ReturnType<typeof setTimeout> | undefined
  let watchdog: ReturnType<typeof setTimeout> | undefined

  const spokenNow = () => {
    const done = none()
    segments.forEach((s, i) => {
      if (i < index) done[s.paragraph] += s.text.length
      else if (i === index) done[s.paragraph] += offset
    })
    return done.map((n, i) => (totals[i] ? Math.min(1, n / totals[i]) : 0))
  }

  /** silence whatever is queued; events from it are ignored from now on */
  const hush = () => {
    generation += 1
    clearTimeout(gap)
    clearTimeout(watchdog)
    synth.cancel()
    alive.clear()
  }

  const fail = () => {
    hush()
    ch.emit({ status: 'error', paragraph: null })
  }

  const speak = () => {
    const token = generation
    const segment = segments[index]
    if (!segment) return fail()
    const from = offset
    const u = new SpeechSynthesisUtterance(segment.text.slice(from))
    u.voice = voice
    u.lang = voice.lang
    u.rate = rate
    u.onstart = () => {
      if (token !== generation) return
      clearTimeout(watchdog)
      ch.emit({ status: 'playing', paragraph: segment.paragraph, spoken: spokenNow() })
    }
    u.onboundary = (e) => {
      if (token !== generation) return
      offset = Math.min(segment.text.length, from + e.charIndex)
      ch.emit({ spoken: spokenNow() })
    }
    u.onend = () => {
      alive.delete(u)
      if (token !== generation) return
      clearTimeout(watchdog)
      index += 1
      offset = 0
      const next = segments[index]
      if (!next) return ch.emit({ status: 'ended', paragraph: null, spoken: spokenNow() })
      ch.emit({ spoken: spokenNow() })
      if (next.paragraph === segment.paragraph) speak()
      else gap = setTimeout(speak, PARAGRAPH_PAUSE / rate) // a breath between paragraphs
    }
    u.onerror = (e) => {
      if (token !== generation || e.error === 'canceled' || e.error === 'interrupted') return
      if (e.error === 'not-allowed') {
        hush()
        ch.emit({ status: 'paused' })
      } else fail()
    }
    alive.add(u)
    watchdog = setTimeout(() => token === generation && fail(), START_TIMEOUT)
    synth.speak(u)
  }

  const play = () => {
    ch.claim()
    const status = ch.get().status
    if (status === 'playing' || status === 'loading') return
    if (status !== 'paused') {
      index = 0
      offset = 0
    }
    hush()
    ch.emit({ status: 'loading', spoken: spokenNow() })
    speak()
  }
  /* The native pause() is unreliable (remote voices and Android ignore it or never resume), so pausing
     cancels and remembers the last word heard; resuming speaks on from there. */
  const pause = () => {
    const status = ch.get().status
    if (status !== 'playing' && status !== 'loading') return
    hush()
    ch.emit({ status: 'paused' })
  }
  const stop = () => {
    hush()
    index = 0
    offset = 0
    ch.emit({ status: 'idle', paragraph: null, spoken: none() })
  }
  const onLeave = () => synth.cancel() // speech would otherwise carry on after a reload
  window.addEventListener('pagehide', onLeave)

  const narrator: Narrator = {
    play,
    pause,
    stop,
    restart() {
      stop()
      play()
    },
    seek: () => undefined,
    setRate(r) {
      rate = r
      const status = ch.get().status
      if (status !== 'playing' && status !== 'loading') return
      hush()
      ch.emit({ status: 'loading' })
      speak()
    },
    position: () => 0,
    wanted: () => false,
    destroy() {
      window.removeEventListener('pagehide', onLeave)
      if (active === narrator || ch.get().status !== 'idle') hush()
      ch.release()
    },
  }
  ch.bind(narrator)
  return narrator
}

/* ── the real waveform of a recording ── */

export type Waveform = {
  /** 0–1 per bar, from the audio itself */
  peaks: number[]
  /** 0–1 loudness around a moment, for the live movement */
  level: (seconds: number) => number
}

const rms = (data: Float32Array, from: number, to: number) => {
  const a = Math.max(0, Math.floor(from))
  const b = Math.min(data.length, Math.ceil(to))
  let sum = 0
  for (let i = a; i < b; i++) sum += data[i] * data[i]
  return b > a ? Math.sqrt(sum / (b - a)) : 0
}

/** Loudness (0–1) of every `window`-sample slice, loudest slice = 1. */
function loudness(data: Float32Array, window: number) {
  const slices = Array.from({ length: Math.max(1, Math.ceil(data.length / window)) }, (_, i) => rms(data, i * window, (i + 1) * window))
  const max = slices.reduce((m, v) => Math.max(m, v), 1e-6)
  return Float32Array.from(slices, (v) => v / max)
}

export function computePeaks(data: Float32Array, bars: number) {
  const step = data.length / bars
  const raw = Array.from({ length: bars }, (_, i) => rms(data, i * step, (i + 1) * step))
  const max = Math.max(...raw, 1e-6)
  return raw.map((v) => Math.max(0.08, v / max))
}

const SLICE = 0.05 // seconds

/** Only small summaries are kept: the decoded samples (megabytes) can be freed once this returns. */
export function waveformOf(data: Float32Array, sampleRate: number, bars: number): Waveform {
  const curve = loudness(data, Math.round(sampleRate * SLICE))
  return {
    peaks: computePeaks(data, bars),
    level(seconds) {
      const at = Math.min(curve.length - 1, Math.max(0, seconds / SLICE - 0.5))
      const i = Math.floor(at)
      return curve[i] + ((curve[i + 1] ?? curve[i]) - curve[i]) * (at - i)
    },
  }
}

const waveforms = new Map<string, Promise<Waveform | null>>()

/** Decode the file once and read its loudness. Asked for only after the visitor presses play. */
export function loadWaveform(url: string, bars = 44) {
  let w = waveforms.get(url)
  if (!w) {
    w = (async (): Promise<Waveform | null> => {
      const res = await fetch(url)
      if (!res.ok) return null
      const audio = await new OfflineAudioContext(1, 1, 22_050).decodeAudioData(await res.arrayBuffer())
      const data = audio.getChannelData(0)
      return waveformOf(data, audio.sampleRate, bars)
    })().catch(() => null)
    waveforms.set(url, w)
    void w.then((result) => result || waveforms.delete(url))
  }
  return w
}
