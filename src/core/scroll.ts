import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Shared, mutable scroll state. It lives outside React on purpose:
 * the 3D scene reads it every frame without causing re-renders.
 */
export const scrollState = {
  /** 0 → 1 over the whole page */
  progress: 0,
  /** scroll velocity (px/frame, Lenis) – handy for subtle effects */
  velocity: 0,
}

const listeners = new Set<(p: number) => void>()
export function onProgress(fn: (p: number) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

let lenis: Lenis | null = null
let tickerFn: ((time: number) => void) | null = null
let progressTrigger: ScrollTrigger | null = null

/**
 * Wires Lenis smooth-scroll into GSAP's ticker so ScrollTrigger and Lenis
 * share one RAF loop. With `smooth = false` native scrolling is kept
 * (reduced motion, or the user switched animations off).
 */
export function initScroll({ smooth }: { smooth: boolean }) {
  destroyScroll()

  if (smooth) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true })
    lenis.on('scroll', (l: Lenis) => {
      scrollState.velocity = l.velocity
      ScrollTrigger.update()
    })
    tickerFn = (time: number) => lenis?.raf(time * 1000)
    gsap.ticker.add(tickerFn)
    gsap.ticker.lagSmoothing(0)
  }

  progressTrigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      scrollState.progress = self.progress
      listeners.forEach((fn) => fn(self.progress))
    },
  })
  scrollState.progress = progressTrigger.progress
  listeners.forEach((fn) => fn(scrollState.progress))
}

export function destroyScroll() {
  progressTrigger?.kill()
  progressTrigger = null
  if (tickerFn) gsap.ticker.remove(tickerFn)
  tickerFn = null
  lenis?.destroy()
  lenis = null
}

/** Smooth (or instant) scroll to an anchor, used by nav links. */
export function scrollToTarget(target: string | HTMLElement) {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 })
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    el?.scrollIntoView({ behavior: 'auto' })
  }
}

export { gsap, ScrollTrigger }
