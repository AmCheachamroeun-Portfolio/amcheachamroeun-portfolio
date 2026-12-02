import { isNarrating } from './audioFocus'
import { getSettings, subscribeSettings } from './settings'

/**
 * Optional interaction sounds — synthesised with the Web Audio API, so there are no audio
 * files to download. Off unless the visitor turns it on in Settings; never loops or autoplays.
 */
export type Cue = 'click' | 'switch' | 'open' | 'done'

/** One family of short, soft sine tones: notes, length in seconds, peak level. */
const cues: Record<Cue, { notes: number[]; d: number; g: number }> = {
  click: { notes: [660], d: 0.04, g: 0.02 },
  switch: { notes: [523.25, 659.25], d: 0.085, g: 0.022 },
  open: { notes: [392, 587.33], d: 0.12, g: 0.022 },
  done: { notes: [587.33, 880], d: 0.16, g: 0.026 },
}

const IDLE_MS = 4000

let ctx: AudioContext | null = null
let out: AudioNode | null = null
let sleep: ReturnType<typeof setTimeout> | undefined
let last = 0

function close() {
  clearTimeout(sleep)
  void ctx?.close().catch(() => undefined)
  ctx = out = null
}

// switching sounds off releases the audio device straight away
subscribeSettings(() => {
  if (!getSettings().sound && ctx) close()
})

export function playSound(cue: Cue) {
  if (!getSettings().sound || isNarrating()) return
  const now = performance.now()
  if (now - last < 60) return // never stack sounds
  last = now
  try {
    if (!ctx) {
      ctx = new AudioContext()
      // one gentle low-pass for every cue takes the digital edge off
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 2600
      filter.connect(ctx.destination)
      out = filter
    }
    if (ctx.state === 'suspended') void ctx.resume()
    const { notes, d, g } = cues[cue]
    const t0 = ctx.currentTime + 0.004
    notes.forEach((freq, i) => {
      const osc = ctx!.createOscillator()
      const gain = ctx!.createGain()
      const start = t0 + (i * d) / (notes.length + 1)
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(g, start + 0.006)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + d)
      osc.connect(gain).connect(out!)
      osc.onended = () => gain.disconnect()
      osc.start(start)
      osc.stop(start + d + 0.02)
    })
    clearTimeout(sleep)
    sleep = setTimeout(() => void ctx?.suspend().catch(() => undefined), IDLE_MS)
  } catch {
    /* audio unavailable */
  }
}

/** One delegated listener gives every button a soft tick. App-switch buttons play their own cue. */
let installed = false
export function installClickSounds() {
  if (installed) return
  installed = true
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest('button, [role="button"], a[href]')
      if (!el || el.matches('[data-task], [data-app], [data-sound="off"], :disabled')) return
      playSound('click')
    },
    { capture: true },
  )
}
