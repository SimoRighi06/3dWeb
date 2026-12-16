import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, Color, MathUtils, Vector3, type Fog, type PerspectiveCamera } from 'three'
import { scrollState } from '../../../core/scroll'
import { CAMERA_KEYS, POOL, curveParam, journey, partAt } from './journey'

const AIR = new Color('#f6e2c8')
const POOLSIDE = new Color('#bfe9ee')

/**
 * Scroll-driven camera. Progress is damped (frame-rate independent), mapped onto
 * key frames shared with the HTML, and followed along Catmull-Rom splines.
 * The pointer adds a gentle parallax on wide screens.
 */
export function CameraRig() {
  const { camera, pointer, size, scene } = useThree()
  const smoothed = useRef(scrollState.progress)
  const posCurve = useMemo(() => new CatmullRomCurve3(CAMERA_KEYS.map((k) => new Vector3(...k.pos)), false, 'centripetal'), [])
  const lookCurve = useMemo(() => new CatmullRomCurve3(CAMERA_KEYS.map((k) => new Vector3(...k.look)), false, 'centripetal'), [])
  const tmpPos = useMemo(() => new Vector3(), [])
  const tmpLook = useMemo(() => new Vector3(), [])
  const parallax = useMemo(() => new Vector3(), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1)
    smoothed.current = MathUtils.damp(smoothed.current, scrollState.progress, 3.4, dt)
    const p = smoothed.current
    journey.p = p
    journey.part = partAt(p)
    journey.time += dt

    const t = curveParam(p)
    posCurve.getPoint(t, tmpPos)
    lookCurve.getPoint(t, tmpLook)

    const strength = size.width > 900 ? 1 : 0
    parallax.x = MathUtils.damp(parallax.x, pointer.x * 0.6 * strength, 2, dt)
    parallax.y = MathUtils.damp(parallax.y, pointer.y * 0.3 * strength, 2, dt)
    // never let the camera sink into water that has not opened yet
    const minY = journey.part > 0.92 ? POOL.floor + 0.6 : 0.6
    camera.position.set(tmpPos.x + parallax.x, Math.max(minY, tmpPos.y + parallax.y), tmpPos.z)
    camera.lookAt(tmpLook)

    // inside the parted pool the air turns blue-green
    journey.depth = MathUtils.clamp(-camera.position.y / 1.2, 0, 1)
    const fog = scene.fog as Fog | null
    if (fog) {
      fog.color.copy(AIR).lerp(POOLSIDE, journey.depth)
      fog.near = MathUtils.lerp(28, 14, journey.depth)
      fog.far = MathUtils.lerp(260, 90, journey.depth)
    }

    const cam = camera as PerspectiveCamera
    const aspect = size.width / size.height
    const targetFov = aspect < 0.8 ? 62 : aspect < 1.2 ? 52 : 44
    if (Math.abs(cam.fov - targetFov) > 0.01) {
      cam.fov = targetFov
      cam.updateProjectionMatrix()
    }
  })

  return null
}
