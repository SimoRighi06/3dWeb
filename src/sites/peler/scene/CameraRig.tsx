import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, MathUtils, Vector3, type PerspectiveCamera } from 'three'
import { scrollState } from '../../../core/scroll'
import { HOTEL } from './world'
import { updateLive } from './live'

const H = HOTEL
/** One stop per page section: hero → lago → suite → ristorante → esperienze → sera. */
const STOPS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [7, 7.5, 50], look: [4, 3, -40] },
  { pos: [12, 4.2, 22], look: [-8, 3, -30] },
  { pos: [H.x + 26, 7, H.z + 19], look: [H.x + 1, 2, H.z] },
  { pos: [H.x + 21, 2.6, H.z + 15], look: [H.x + 5, 1.4, H.z + 4] },
  { pos: [8, 1.7, -22], look: [-2, 2, -80] },
  { pos: [2, 18, 44], look: [0, 1, -60] },
]

/**
 * Scroll-driven camera: progress is damped (frame-rate independent),
 * positions follow a Catmull-Rom spline, the pointer adds a gentle parallax.
 */
export function CameraRig() {
  const { camera, pointer, size } = useThree()
  const smoothed = useRef(scrollState.progress)
  const posCurve = useMemo(() => new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.pos)), false, 'centripetal'), [])
  const lookCurve = useMemo(() => new CatmullRomCurve3(STOPS.map((s) => new Vector3(...s.look)), false, 'centripetal'), [])
  const tmpPos = useMemo(() => new Vector3(), [])
  const tmpLook = useMemo(() => new Vector3(), [])
  const parallax = useMemo(() => new Vector3(), [])

  useFrame((_, dt) => {
    smoothed.current = MathUtils.damp(smoothed.current, scrollState.progress, 3.2, Math.min(dt, 0.1))
    const p = smoothed.current
    updateLive(p)

    posCurve.getPoint(p, tmpPos)
    lookCurve.getPoint(p, tmpLook)

    // pointer parallax only on wide screens (no pointer on touch)
    const strength = size.width > 900 ? 1 : 0
    parallax.x = MathUtils.damp(parallax.x, pointer.x * 1.2 * strength, 2, dt)
    parallax.y = MathUtils.damp(parallax.y, pointer.y * 0.5 * strength, 2, dt)

    camera.position.set(tmpPos.x + parallax.x, Math.max(0.8, tmpPos.y + parallax.y), tmpPos.z)
    camera.lookAt(tmpLook)

    // narrower screens: pull the field of view wider so the hotel stays framed
    const cam = camera as PerspectiveCamera
    const targetFov = size.width / size.height < 0.8 ? 58 : 42
    if (Math.abs(cam.fov - targetFov) > 0.01) {
      cam.fov = targetFov
      cam.updateProjectionMatrix()
    }
  })

  return null
}
