import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chooseSource, chunkText, computePeaks, createRecordedNarrator, formatTime, initialState, paragraphAt, pickVoice, readManifestEntry, speakable, speechSegments, waveformOf, type NarrationState, type Recording } from './narration'

const voice = (name: string, lang: string, isDefault = false) => ({ name, lang, default: isDefault }) as SpeechSynthesisVoice
const recording = (outdated: boolean): Recording => ({ url: '/audio/about-km.mp3', outdated, starts: null })

describe('narration text', () => {
  it('drops bracketed placeholders and turns dashes into pauses', () => {
    expect(speakable('I build — and ship [TODO] things.')).toBe('I build, and ship things.')
    expect(speakable('我——开发者')).toBe('我，开发者')
  })

  it('keeps every word, within the chunk limit, without splitting names such as Next.js', () => {
    const text = 'I use Next.js daily. ' + 'It works well and I like it a lot. '.repeat(20)
    const chunks = chunkText(text, 80)
    expect(chunks.every((c) => c.length <= 80)).toBe(true)
    expect(chunks.join(' ').replace(/\s+/g, ' ')).toBe(text.trim())
    expect(chunks[0]).toContain('Next.js')
  })

  it('remembers which paragraph each segment belongs to', () => {
    expect(speechSegments(['One. Two.', '', 'Three.']).map((s) => [s.paragraph, s.text])).toEqual([
      [0, 'One. Two.'],
      [2, 'Three.'],
    ])
  })

  it('formats times', () => {
    expect(formatTime(0)).toBe('0:00')
    expect(formatTime(37.25)).toBe('0:37')
    expect(formatTime(125)).toBe('2:05')
    expect(formatTime(Number.NaN)).toBe('0:00')
  })
})

describe('voice choice', () => {
  it('prefers natural voices over the default and over novelty voices', () => {
    const voices = [voice('Albert', 'en-US', true), voice('Samantha', 'en-US'), voice('Microsoft Aria Online (Natural)', 'en-US')]
    expect(pickVoice(voices, 'en')?.name).toContain('Aria')
    expect(pickVoice(voices.slice(0, 2), 'en')?.name).toBe('Samantha')
  })

  it('never uses Cantonese or Taiwanese voices for zh-CN', () => {
    const voices = [voice('Sinji', 'zh-HK'), voice('Meijia', 'zh-TW'), voice('Tingting', 'zh-CN')]
    expect(pickVoice(voices, 'zh-CN')?.name).toBe('Tingting')
    expect(pickVoice(voices.slice(0, 2), 'zh-CN')).toBeNull()
  })

  it('returns nothing when the language has no voice', () => {
    expect(pickVoice([voice('Samantha', 'en-US')], 'km')).toBeNull()
  })
})

describe('recordings', () => {
  it('reads the manifest defensively', () => {
    expect(readManifestEntry(undefined, 4)).toEqual({ outdated: false, starts: null, version: '' })
    expect(readManifestEntry({ paragraphStarts: [0, 10, 20, 30], version: 2 }, 4)).toEqual({ outdated: false, starts: [0, 10, 20, 30], version: '2' })
    expect(readManifestEntry({ paragraphStarts: [0, 10] }, 4).starts).toBeNull()
    expect(readManifestEntry({ paragraphStarts: [0, 10, 5, 30] }, 4).starts).toBeNull()
    expect(readManifestEntry({ outdated: true, paragraphStarts: [0, 10, 20, 30] }, 4).starts).toBeNull()
  })

  it('finds the paragraph being read', () => {
    expect(paragraphAt([2, 10], 0)).toBeNull()
    expect(paragraphAt([0, 10], 9)).toBe(0)
    expect(paragraphAt([0, 10], 10)).toBe(1)
  })

  it('orders the sources: current recording, device voice, outdated recording', () => {
    const v = voice('Sreymom', 'km-KH')
    expect(chooseSource(recording(false), v)?.kind).toBe('recorded')
    expect(chooseSource(recording(true), v)?.kind).toBe('speech')
    expect(chooseSource(recording(true), null)?.kind).toBe('recorded')
    expect(chooseSource(null, v)?.kind).toBe('speech')
    expect(chooseSource(null, null)).toBeNull()
  })

  it('draws the waveform from the loudness of the audio', () => {
    const data = new Float32Array(400)
    data.fill(0.5, 0, 100)
    data.fill(0.25, 200, 300)
    const [a, b, c, d] = computePeaks(data, 4)
    expect(a).toBe(1)
    expect(c).toBeCloseTo(0.5)
    expect([b, d]).toEqual([0.08, 0.08])
  })
})

describe('waveform', () => {
  it('follows the loudness over time from a small summary of the samples', () => {
    const data = new Float32Array(2000) // 2 s at 1 kHz: loud first half, silent second half
    data.fill(0.4, 0, 1000)
    const wave = waveformOf(data, 1000, 4)
    expect(wave.peaks).toEqual([1, 1, 0.08, 0.08])
    expect(wave.level(0.5)).toBeCloseTo(1)
    expect(wave.level(1.5)).toBeCloseTo(0)
    expect(wave.level(99)).toBeCloseTo(0)
  })
})

describe('recorded playback', () => {
  class FakeAudio {
    static last: FakeAudio
    paused = true
    ended = false
    currentTime = 0
    duration = 30
    readyState = 4
    src = ''
    preload = ''
    playbackRate = 1
    defaultPlaybackRate = 1
    onplaying?: () => void
    onpause?: () => void
    onerror?: () => void
    onprogress?: () => void
    constructor() {
      FakeAudio.last = this
    }
    play() {
      this.paused = false
      return Promise.resolve()
    }
    pause() {
      this.paused = true
    }
    load() {}
    removeAttribute() {}
  }
  const start = () => {
    let state: NarrationState = initialState
    const narrator = createRecordedNarrator(recording(false), (s) => (state = s), 1)
    return { narrator, audio: FakeAudio.last, status: () => state.status }
  }
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('Audio', FakeAudio)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('remembers that the visitor was waiting when the file fails', () => {
    const { narrator, audio, status } = start()
    audio.onerror?.()
    expect(narrator.wanted()).toBe(false) // failed before anyone pressed play
    narrator.play()
    audio.onplaying?.()
    audio.onerror?.()
    expect([status(), narrator.wanted()]).toEqual(['error', true])
    narrator.destroy()
  })

  it('does not count as waiting after pause or stop', () => {
    const { narrator } = start()
    narrator.play()
    narrator.pause()
    expect(narrator.wanted()).toBe(false)
    narrator.play()
    narrator.stop()
    expect(narrator.wanted()).toBe(false)
    narrator.destroy()
  })

  it('ignores the late pause event of a restart', () => {
    const { narrator, audio, status } = start()
    narrator.play()
    audio.onplaying?.()
    narrator.restart()
    audio.onpause?.() // queued by the stop inside restart, delivered once playing again
    expect(status()).toBe('loading')
    narrator.destroy()
  })

  it('gives up on a request that hangs, but not on a slow one', () => {
    const { narrator, audio, status } = start()
    narrator.play()
    vi.advanceTimersByTime(8_000)
    audio.onprogress?.()
    vi.advanceTimersByTime(8_000)
    expect(status()).toBe('loading')
    vi.advanceTimersByTime(5_000)
    expect([status(), narrator.wanted(), audio.paused]).toEqual(['error', true, true])
    narrator.destroy()
  })
})
