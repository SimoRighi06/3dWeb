import { Suspense, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { qualitySettings, type QualityTier } from './quality'
import type { SceneComponent } from './Stage'

type Props = {
  tier: QualityTier
  Scene: SceneComponent
  ready: boolean
  onReady: () => void
  onFallback: () => void
}

/** Fires once, after the first real frame of the scene has been drawn. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const [done, setDone] = useState(false)
  useFrame(() => {
    if (!done) {
      setDone(true)
      requestAnimationFrame(onReady)
    }
  })
  return null
}

export default function StageCanvas({ tier, Scene, ready, onReady, onFallback }: Props) {
  const settings = qualitySettings[tier]
  const [dpr, setDpr] = useState(settings.dpr[1])

  return (
    <Canvas
      className={`stage__canvas ${ready ? 'is-ready' : ''}`}
      dpr={dpr}
      flat
      // listen on the page, not the canvas: the HTML sits on top of it
      eventSource={document.body}
      eventPrefix="client"
      style={{ pointerEvents: 'none' }}
      gl={{ antialias: settings.antialias, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: 42, near: 0.1, far: 900, position: [0, 6, 40] }}
    >
      <PerformanceMonitor
        // lower resolution first; if FPS keeps flip-flopping, drop the tier
        onDecline={() => setDpr((d) => Math.max(settings.dpr[0], +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(settings.dpr[1], +(d + 0.25).toFixed(2)))}
        flipflops={3}
        onFallback={onFallback}
      >
        <Suspense fallback={null}>
          <Scene tier={tier} />
          <FirstFrame onReady={onReady} />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  )
}
