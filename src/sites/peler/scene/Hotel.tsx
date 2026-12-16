import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Object3D } from 'three'
import { HOTEL } from './world'
import { live } from './live'

const plaster = new MeshLambertMaterial({ color: '#efe6d8' })
const stone = new MeshLambertMaterial({ color: '#b9ad9b' })
const roof = new MeshLambertMaterial({ color: '#3b3632' })
const wood = new MeshLambertMaterial({ color: '#7a5a40' })
const pool = new MeshBasicMaterial({ color: '#4fb3c8' })

const glassDay = new Color('#3b4a57')
const glassNight = new Color('#ffcf8a').multiplyScalar(1.6)
const bulbNight = new Color('#ffd9a0').multiplyScalar(2)

/**
 * Stylised modern lake hotel: two stacked plaster volumes, deep roof slabs,
 * a lake-side restaurant pergola with string lights, pool and jetty.
 * The building faces +X (the lake).
 */
export function Hotel() {
  const windows = useRef<InstancedMesh>(null)
  const bulbs = useRef<InstancedMesh>(null)
  const windowMat = useMemo(() => new MeshBasicMaterial({ color: glassDay.clone() }), [])
  const bulbMat = useMemo(() => new MeshBasicMaterial({ color: '#cbbfa8' }), [])
  const poolMat = useMemo(() => pool.clone(), [])

  const windowCount = 2 * 7
  const bulbCount = 18

  useLayoutEffect(() => {
    const o = new Object3D()
    let i = 0
    for (let floor = 0; floor < 2; floor++) {
      const cols = floor === 0 ? 7 : 5
      for (let c = 0; c < 7; c++) {
        o.position.set(floor === 0 ? 2.51 : 1.51, 0.35 + floor * 2.1 + 0.9, -3 + c * 1 + (floor === 1 ? 1 : 0))
        o.rotation.set(0, Math.PI / 2, 0)
        o.scale.setScalar(c < cols ? 1 : 0)
        o.updateMatrix()
        windows.current!.setMatrixAt(i++, o.matrix)
      }
    }
    windows.current!.instanceMatrix.needsUpdate = true

    for (let b = 0; b < bulbCount; b++) {
      const t = b / (bulbCount - 1)
      o.position.set(4.2 + t * 4.2, 2.05 - Math.sin(t * Math.PI * 3) * 0.12, b % 2 ? 3.6 : 7.4)
      o.rotation.set(0, 0, 0)
      o.scale.setScalar(1)
      o.updateMatrix()
      bulbs.current!.setMatrixAt(b, o.matrix)
    }
    bulbs.current!.instanceMatrix.needsUpdate = true
  }, [])

  useFrame(() => {
    const n = live.night
    windowMat.color.copy(glassDay).lerp(glassNight, Math.min(1, n * 1.4))
    bulbMat.color.set('#cbbfa8').lerp(bulbNight, n)
    poolMat.color.set('#4fb3c8').lerp(new Color('#1fd0ff'), n * 0.8)
  })

  return (
    <group position={[HOTEL.x, HOTEL.y, HOTEL.z]}>
      {/* stone base / terrace */}
      <mesh material={stone} position={[1, -0.3, 1]}>
        <boxGeometry args={[16, 0.6, 14]} />
      </mesh>
      {/* ground floor */}
      <mesh material={plaster} position={[0, 1.05, 0]}>
        <boxGeometry args={[5, 2.1, 8]} />
      </mesh>
      <mesh material={roof} position={[0.4, 2.15, 0]}>
        <boxGeometry args={[6.2, 0.14, 9]} />
      </mesh>
      {/* first floor, set back */}
      <mesh material={plaster} position={[-0.5, 3.1, 0.5]}>
        <boxGeometry args={[4, 1.9, 6]} />
      </mesh>
      <mesh material={roof} position={[-0.2, 4.1, 0.5]}>
        <boxGeometry args={[5.2, 0.14, 7]} />
      </mesh>

      <instancedMesh ref={windows} args={[undefined, windowMat, windowCount]}>
        <planeGeometry args={[0.62, 1.25]} />
      </instancedMesh>

      {/* restaurant pergola on the water */}
      <group position={[0, 0, 0]}>
        {[
          [4.2, 3.6], [8.4, 3.6], [4.2, 7.4], [8.4, 7.4],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} material={wood} position={[x, 1.05, z]}>
            <boxGeometry args={[0.14, 2.1, 0.14]} />
          </mesh>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} material={wood} position={[6.3, 2.15, 3.4 + i * 0.5]}>
            <boxGeometry args={[4.6, 0.06, 0.12]} />
          </mesh>
        ))}
        <instancedMesh ref={bulbs} args={[undefined, bulbMat, bulbCount]}>
          <sphereGeometry args={[0.07, 6, 4]} />
        </instancedMesh>
      </group>

      {/* pool */}
      <mesh material={poolMat} rotation-x={-Math.PI / 2} position={[1.8, 0.02, -4.6]}>
        <planeGeometry args={[3.2, 2]} />
      </mesh>

      {/* jetty */}
      <mesh material={wood} position={[12, -0.55, -2]}>
        <boxGeometry args={[9, 0.12, 1.1]} />
      </mesh>
    </group>
  )
}
