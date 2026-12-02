import { Loader2, Pause, Play, RotateCcw, SkipBack, Square } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  RATES,
  chooseSource,
  createRecordedNarrator,
  createSpeechNarrator,
  findSources,
  formatTime,
  initialState,
  loadWaveform,
  speakable,
  speechSegments,
  type NarrationSource,
  type NarrationState,
  type Narrator,
  type Rate,
  type Waveform,
} from '../../lib/narration'
import { isReducedMotion } from '../../lib/settings'

const RATE_KEY = 'devos-narration-rate'

function savedRate(): Rate {
  try {
    const v = Number(localStorage.getItem(RATE_KEY))
    return RATES.find((r) => r === v) ?? 1
  } catch {
    return 1
  }
}

/** Seekable track of a recording: a plain line until the file has been decoded, then its real waveform. */
function Seek({ narrator, state, wave, onSeek }: { narrator: () => Narrator | null; state: NarrationState; wave: Waveform | null; onSeek: (t: number) => void }) {
  const { t } = useTranslation()
  const root = useRef<HTMLDivElement>(null)
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  const { duration, status, time } = state
  const playing = status === 'playing'

  const draw = useCallback(
    (seconds: number, live: boolean) => {
      const fraction = duration ? Math.min(1, seconds / duration) : 0
      root.current?.style.setProperty('--played', `${fraction * 100}%`)
      if (!wave) return
      const head = Math.floor(fraction * wave.peaks.length)
      const level = live ? wave.level(seconds) : 0
      bars.current.forEach((bar, i) => {
        if (!bar) return
        const near = Math.max(0, 1 - Math.abs(i - head) / 4)
        bar.style.scale = live && near ? `1 ${1 + near * level * 0.55}` : ''
      })
    },
    [duration, wave],
  )

  // follow the audio every frame while it plays; otherwise draw the resting position once
  useEffect(() => {
    if (!playing) return draw(time, false)
    const move = !isReducedMotion()
    let frame = requestAnimationFrame(function tick() {
      draw(narrator()?.position() ?? 0, move)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, time, draw, narrator])

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -5 : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 5 : 0
    if (!step) return
    e.preventDefault()
    onSeek(time + step)
  }

  const layer = (colour: string, refs: boolean) =>
    wave!.peaks.map((p, i) => (
      <span
        key={i}
        ref={refs ? (el) => void (bars.current[i] = el) : undefined}
        className={`min-w-0 flex-1 rounded-full ${colour}`}
        style={{ height: `${Math.round(p * 100)}%`, minHeight: 3 }}
      />
    ))

  return (
    <div ref={root} className="relative h-10 rounded-lg has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary" style={{ '--played': '0%' } as CSSProperties}>
      {wave ? (
        <div aria-hidden="true" className="absolute inset-x-0 inset-y-1.5">
          <div className="flex h-full items-center gap-[2px]">{layer('bg-fg/22', true)}</div>
          <div className="absolute inset-0 flex items-center gap-[2px]" style={{ clipPath: 'inset(-6px calc(100% - var(--played)) -6px 0)' }}>
            {layer('bg-primary', false)}
          </div>
        </div>
      ) : (
        <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-fg/14">
          <div className="h-full rounded-full bg-primary" style={{ width: 'var(--played)' }} />
        </div>
      )}
      <input
        type="range"
        min={0}
        max={duration ?? 0}
        step={0.1}
        value={Math.min(time, duration ?? 0)}
        disabled={duration === null}
        onChange={(e) => onSeek(Number(e.target.value))}
        onKeyDown={onKey}
        aria-label={t('os.about.narration.seek')}
        aria-valuetext={t('os.about.narration.position', { time: formatTime(time), total: formatTime(duration ?? 0) })}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
      />
    </div>
  )
}

/** A device voice has no timeline, so progress is shown as the paragraphs it has read. */
function Reading({ lengths, state }: { lengths: number[]; state: NarrationState }) {
  const { t } = useTranslation()
  const spoken = state.spoken
  const total = lengths.reduce((n, l) => n + l, 0) || 1
  const read = Math.round((lengths.reduce((n, l, i) => n + l * (spoken[i] ?? 0), 0) / total) * 100)
  return (
    <div role="progressbar" aria-label={t('os.about.narration.progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={read} className="flex h-10 items-center gap-1">
      {lengths.map((length, i) =>
        length ? (
          <span key={i} className={`h-1 overflow-hidden rounded-full transition-[height,background-color] duration-200 ${state.paragraph === i ? 'h-1.5 bg-fg/24' : 'bg-fg/14'}`} style={{ flexGrow: length, flexBasis: 0 }}>
            <span className="block h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${(spoken[i] ?? 0) * 100}%` }} />
          </span>
        ) : null,
      )}
    </div>
  )
}

/**
 * Narration of the introduction. Never starts on its own; leaving About Me or changing language unmounts it,
 * which silences it. (AboutApp keys it by language.)
 */
export function NarrationPlayer({ lang, paragraphs, onParagraph }: { lang: string; paragraphs: string[]; onParagraph: (i: number | null) => void }) {
  const { t } = useTranslation()
  const [source, setSource] = useState<NarrationSource | null | undefined>(undefined) // undefined = still looking
  const [state, setState] = useState<NarrationState>(initialState)
  const [rate, setRate] = useState<Rate>(savedRate)
  const [wave, setWave] = useState<Waveform | null>(null)
  const [fellBack, setFellBack] = useState(false)
  const [asked, setAsked] = useState(false) // play pressed before a source was known

  const narratorRef = useRef<Narrator | null>(null)
  const fallback = useRef<SpeechSynthesisVoice | null>(null)
  const text = useRef(paragraphs)
  const rateRef = useRef(rate)
  const askedRef = useRef(false)
  const used = useRef(false) // the visitor has played or scrubbed the current source

  // find out what can speak this language
  useEffect(() => {
    let on = true
    const look = () =>
      void findSources(lang, text.current.length).then(({ recording, voice }) => {
        if (!on) return
        fallback.current = voice
        setSource((old) => {
          const next = chooseSource(recording, voice)
          if (!old) return next
          // a voice that shows up late still beats an outdated recording nobody has started
          const stale = old.kind === 'recorded' && old.recording.outdated
          return stale && next?.kind === 'speech' && !used.current ? next : old
        })
      })
    look()
    // voices that arrive late (first visit in some browsers) still count
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null
    synth?.addEventListener?.('voiceschanged', look)
    return () => {
      on = false
      synth?.removeEventListener?.('voiceschanged', look)
    }
  }, [lang])

  // one narrator per source; destroying it is what guarantees silence on the way out
  useEffect(() => {
    if (!source) return
    const narrator =
      source.kind === 'recorded'
        ? createRecordedNarrator(source.recording, setState, rateRef.current)
        : createSpeechNarrator(speechSegments(text.current), text.current.length, source.voice, setState, rateRef.current)
    narratorRef.current = narrator
    if (askedRef.current) {
      askedRef.current = false
      setAsked(false)
      used.current = true
      narrator.play()
    }
    return () => {
      narrator.destroy()
      narratorRef.current = null
      setState(initialState)
    }
  }, [source])

  const { status, paragraph, duration, time } = state
  const recording = source?.kind === 'recorded' ? source.recording : null

  useEffect(() => onParagraph(paragraph), [paragraph, onParagraph])
  useEffect(() => () => onParagraph(null), [onParagraph])

  // the waveform is read from the file itself, once somebody actually listens
  const listening = status === 'playing'
  useEffect(() => {
    if (!listening || !recording) return
    let on = true
    void loadWaveform(recording.url).then((w) => on && setWave(w))
    return () => {
      on = false
    }
  }, [listening, recording])

  // a recording that cannot be loaded hands over to the device voice, when there is one
  useEffect(() => {
    if (status !== 'error' || !recording || !fallback.current) return
    // somebody waiting to listen should not have to press play a second time
    askedRef.current = narratorRef.current?.wanted() ?? false
    setAsked(askedRef.current)
    setFellBack(true)
    setWave(null)
    setSource({ kind: 'speech', voice: fallback.current })
  }, [status, recording])

  const playing = status === 'playing'
  const working = asked || status === 'loading'
  const unavailable = source === null

  const toggle = () => {
    const narrator = narratorRef.current
    if (!narrator) {
      if (source === undefined) {
        askedRef.current = !askedRef.current
        setAsked(askedRef.current)
      }
      return
    }
    if (playing || status === 'loading') narrator.pause()
    else {
      used.current = true
      narrator.play()
    }
  }
  const changeRate = (r: Rate) => {
    setRate(r)
    rateRef.current = r
    narratorRef.current?.setRate(r)
    try {
      localStorage.setItem(RATE_KEY, String(r))
    } catch {
      /* storage unavailable — the speed applies for this visit only */
    }
  }
  const stableNarrator = useCallback(() => narratorRef.current, [])

  const label = playing || status === 'loading' || asked ? t('os.about.narration.pause') : status === 'ended' ? t('os.about.narration.replay') : status === 'paused' ? t('os.about.narration.resume') : t('os.about.narration.play')
  const message = unavailable
    ? t('os.about.narration.unavailable')
    : status === 'error'
      ? t('os.about.narration.error')
      : working
        ? t('os.about.narration.loading')
        : fellBack
          ? t('os.about.narration.fallback')
          : ''
  const about =
    source?.kind === 'speech'
      ? paragraph === null
        ? t('os.about.narration.device', { name: source.voice.name })
        : t('os.about.narration.paragraph', { n: paragraph + 1, total: paragraphs.length })
      : recording
        ? t(recording.outdated ? 'os.about.narration.recordedOld' : 'os.about.narration.recorded')
        : t('os.about.narration.label')

  const small = 'flex h-8 w-8 items-center justify-center rounded-[9px] text-muted transition-[background-color,color,scale] duration-150 hover:bg-fg/8 hover:text-fg disabled:pointer-events-none disabled:opacity-35 pointer-coarse:h-10 pointer-coarse:w-10'

  return (
    <div role="group" aria-label={t('os.about.narration.label')} data-narration={source === undefined ? 'looking' : (source?.kind ?? 'none')} data-status={status} className="media-surface mb-4 rounded-[22px] p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={unavailable}
          data-sound="off"
          aria-label={label}
          title={label}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cta text-on-cta shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_10px_18px_-12px_rgb(0_0_0/0.6)] transition-[scale,background-color] duration-150 hover:bg-cta-hover disabled:bg-fg/10 disabled:text-faint disabled:shadow-none"
        >
          {working ? <Loader2 size={20} className="animate-spin" /> : playing ? <Pause size={19} fill="currentColor" /> : status === 'ended' ? <RotateCcw size={19} /> : <Play size={19} fill="currentColor" className="ml-0.5" />}
        </button>

        <div className="min-w-0 flex-1">
          {source?.kind === 'speech' ? (
            <Reading lengths={paragraphs.map((p) => speakable(p).length)} state={state} />
          ) : recording ? (
            <Seek
                narrator={stableNarrator}
                state={state}
                wave={wave}
                onSeek={(s) => {
                  used.current = true
                  narratorRef.current?.seek(s)
                }}
              />
          ) : (
            <div aria-hidden="true" className="flex h-10 items-center">
              <div className="h-1 w-full rounded-full bg-fg/10" />
            </div>
          )}
        </div>

        {recording && (
          <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-muted" data-narration-time>
            <span className="text-fg">{formatTime(time)}</span>
            {duration !== null && ` / ${formatTime(duration)}`}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-card-border pt-2.5">
        <p className="grow basis-44 px-0.5 text-[11.5px] leading-5 text-muted">
          <span role="status" aria-live="polite" className={message ? '' : 'sr-only'}>
            {message}
          </span>
          {!message && about}
        </p>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
          <div className="flex items-center gap-0.5">
            <button type="button" onClick={() => narratorRef.current?.restart()} disabled={status === 'idle'} data-sound="off" aria-label={t('os.about.narration.restart')} title={t('os.about.narration.restart')} className={small}>
              <SkipBack size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                askedRef.current = false
                setAsked(false)
                narratorRef.current?.stop()
              }}
              disabled={status === 'idle' && !asked}
              data-sound="off"
              aria-label={t('os.about.narration.stop')}
              title={t('os.about.narration.stop')}
              className={small}
            >
              <Square size={13} fill="currentColor" />
            </button>
          </div>
          <div role="group" aria-label={t('os.about.narration.speed')} className="segmented">
            {RATES.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={rate === r}
                onClick={() => changeRate(r)}
                disabled={unavailable}
                className="segment px-2 py-1 font-mono text-[11px] tabular-nums disabled:opacity-35 pointer-coarse:min-h-9 pointer-coarse:min-w-10"
              >
                {r}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
