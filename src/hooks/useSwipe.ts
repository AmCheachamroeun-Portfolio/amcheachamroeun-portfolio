import { useRef, type MouseEvent, type PointerEvent } from 'react'

/**
 * Horizontal swipe for touch and pen. Spread the result on an element with `touch-pan-y touch-pinch-zoom`, so
 * vertical scrolling and pinching stay with the browser. The click that can follow a swipe is swallowed.
 */
export function useSwipe(onSwipe: (direction: 1 | -1) => void, enabled = true) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null)
  const swiped = useRef(false)
  return {
    onPointerDown(e: PointerEvent) {
      swiped.current = false
      // a second finger means pinching, not swiping
      start.current = enabled && e.pointerType !== 'mouse' && e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null
    },
    onPointerUp(e: PointerEvent) {
      const from = start.current
      start.current = null
      if (!from || from.id !== e.pointerId) return
      const dx = e.clientX - from.x
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(e.clientY - from.y) * 1.4) return
      swiped.current = true
      onSwipe(dx < 0 ? 1 : -1)
    },
    onPointerCancel() {
      start.current = null
    },
    onClickCapture(e: MouseEvent) {
      if (!swiped.current) return
      swiped.current = false
      e.preventDefault()
      e.stopPropagation()
    },
  }
}
