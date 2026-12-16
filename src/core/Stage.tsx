import { lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { useMotion } from './motion'
import type { QualityTier } from './quality'

/** three.js / R3F live only in this chunk, never in the critical path. */
const StageCanvas = lazy(() => import('./StageCanvas'))

export type SceneComponent = ComponentType<{ tier: QualityTier }>

type StageProps = {
  /** lazily imported scene, e.g. lazy(() => import('./scene/LakeScene')) */
  Scene: SceneComponent
  /** lightweight fallback, always painted first (good LCP, no CLS) */
  poster: ReactNode
  /** start the scene anyway after this many ms without interaction */
  autoStartMs?: number
}

/**
 * Start WebGL only once the visitor interacts (pointer, wheel, touch, key, scroll)
 * or after `autoStartMs` of idle time. The first paint is pure HTML + SVG poster,
 * so LCP / TBT stay excellent even on weak phones, and the 3D crossfades in.
 */
function useStartSignal(autoStartMs: number) {
  const [go, setGo] = useState(false)
  useEffect(() => {
    if (go) return
    const events = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'scroll'] as const
    const start = () => setGo(true)
    events.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }))
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    let idleId = 0
    const timer = window.setTimeout(() => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: 2000 })
      else start()
    }, autoStartMs)
    return () => {
      events.forEach((e) => window.removeEventListener(e, start))
      window.clearTimeout(timer)
      if (idleId) w.cancelIdleCallback?.(idleId)
    }
  }, [go, autoStartMs])
  return go
}

export function Stage({ Scene, poster, autoStartMs = 6000 }: StageProps) {
  const { tier, enable3D, downgrade } = useMotion()
  const started = useStartSignal(autoStartMs)
  const [ready, setReady] = useState(false)
  const show3D = enable3D && started

  useEffect(() => {
    if (!show3D) setReady(false)
  }, [show3D])

  return (
    <div className="stage" aria-hidden="true">
      <div className={`stage__poster ${ready ? 'is-hidden' : ''}`}>{poster}</div>
      {show3D && (
        <Suspense fallback={null}>
          <StageCanvas key={tier} tier={tier} Scene={Scene} ready={ready} onReady={() => setReady(true)} onFallback={downgrade} />
        </Suspense>
      )}
    </div>
  )
}
