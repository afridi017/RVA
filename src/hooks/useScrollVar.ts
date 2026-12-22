import { useEffect, type RefObject } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * Exposes the scroll offset (capped at `max`) as a `--scroll` CSS variable on
 * the element, so parallax layers can be moved with transforms only.
 */
export function useScrollVar(ref: RefObject<HTMLElement | null>, max = 800) {
  useEffect(() => {
    const element = ref.current
    if (!element || prefersReducedMotion()) return

    let frame = 0
    const update = () => {
      frame = 0
      element.style.setProperty('--scroll', String(Math.min(window.scrollY, max)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [ref, max])
}
