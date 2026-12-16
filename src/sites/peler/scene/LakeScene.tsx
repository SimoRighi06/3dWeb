import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { AmbientLight, DirectionalLight, Fog, HemisphereLight } from 'three'
import type { QualityTier } from '../../../core/quality'
import { qualitySettings } from '../../../core/quality'
import { live } from './live'
import { Sky } from './Sky'
import { Terrain } from './Terrain'
import { Water } from './Water'
import { Hotel } from './Hotel'
import { Boats } from './Boats'
import { Village } from './Village'
import { CameraRig } from './CameraRig'

function Atmosphere() {
  const scene = useThree((s) => s.scene)
  const sun = useRef<DirectionalLight>(null)
  const hemi = useRef<HemisphereLight>(null)
  const amb = useRef<AmbientLight>(null)
  const fog = useRef<Fog>(null)

  useFrame(() => {
    if (!scene.fog) scene.fog = fog.current
    fog.current!.color.copy(live.fog)
    // thicker haze at dawn/night, clearer at midday
    fog.current!.far = 260 + (1 - Math.abs(live.progress - 0.4) * 2) * 120
    sun.current!.position.copy(live.sunDir).multiplyScalar(100)
    sun.current!.color.copy(live.sun)
    sun.current!.intensity = live.sunIntensity
    hemi.current!.color.copy(live.zenith)
    hemi.current!.groundColor.copy(live.mountainLow)
    hemi.current!.intensity = live.ambient
    amb.current!.intensity = 0.25 + live.ambient * 0.2
  })

  return (
    <>
      <fog ref={fog} attach="fog" args={['#ffffff', 40, 320]} />
      <directionalLight ref={sun} />
      <hemisphereLight ref={hemi} />
      <ambientLight ref={amb} color="#ffffff" />
    </>
  )
}

export default function LakeScene({ tier }: { tier: QualityTier }) {
  const { terrainSegments } = qualitySettings[tier]
  return (
    <>
      <CameraRig />
      <Atmosphere />
      <Sky />
      <Terrain segments={terrainSegments} />
      <Water />
      <Hotel />
      <Village density={tier === 'high' ? 1 : 0.55} />
      <Boats />
    </>
  )
}
