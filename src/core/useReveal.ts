import { useLayoutEffect, type RefObject } from 'react'
import { gsap, ScrollTrigger } from './scroll'

/**
 * Animates every `[data-reveal]` element inside `root` as it enters the viewport.
 *  - data-reveal=""       → fade + rise
 *  - data-reveal="lines"  → each child `.line > span` slides up from a mask
 * With `enabled = false` everything is simply visible (reduced motion).
 */
export function useReveal(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    if (!enabled) {
      el.classList.add('no-reveal')
      return
    }
    el.classList.remove('no-reveal')

    const ctx = gsap.context(() => {
      el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((node) => {
        const mode = node.dataset.reveal
        const targets = mode === 'lines' ? node.querySelectorAll('.line > span') : [node]
        gsap.fromTo(
          targets,
          mode === 'lines' ? { yPercent: 110 } : { autoAlpha: 0, y: 28 },
          {
            ...(mode === 'lines' ? { yPercent: 0 } : { autoAlpha: 1, y: 0 }),
            duration: mode === 'lines' ? 1.1 : 0.9,
            ease: 'expo.out',
            stagger: 0.08,
            scrollTrigger: { trigger: node, start: 'top 88%', once: true },
          },
        )
      })
    }, el)

    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [root, enabled])
}
