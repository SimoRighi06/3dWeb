import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, MeshLambertMaterial } from 'three'
import { lakeHalfWidth } from './world'
import { live } from './live'

const hullMat = new MeshLambertMaterial({ color: '#f4f1ea' })
const mastMat = new MeshLambertMaterial({ color: '#d8d4cc' })

function sailGeometry(h: number, w: number) {
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute([0, 0.2, 0, 0, h, 0, 0, 0.2, w], 3))
  g.computeVertexNormals()
  return g
}

type BoatDef = { x: number; z: number; speed: number; sail: string; kind: 'sail' | 'surf'; phase: number }

const BOATS: BoatDef[] = [
  { x: 6, z: -12, speed: 1.1, sail: '#fbf7ef', kind: 'sail', phase: 0 },
  { x: -4, z: -34, speed: 0.8, sail: '#fbf7ef', kind: 'sail', phase: 1.3 },
  { x: 9, z: -58, speed: 1.4, sail: '#f2e3c9', kind: 'sail', phase: 2.1 },
  { x: -8, z: -80, speed: 0.9, sail: '#fbf7ef', kind: 'sail', phase: 0.7 },
  { x: 2, z: 8, speed: 2.4, sail: '#ff6a3d', kind: 'surf', phase: 3.1 },
  { x: -6, z: -4, speed: 2.1, sail: '#2ec4b6', kind: 'surf', phase: 1.9 },
  { x: 10, z: 16, speed: 2.6, sail: '#ffd23f', kind: 'surf', phase: 0.4 },
]

/** Sailing boats and windsurfers – the soul of Torbole. They run south with the Pelèr. */
export function Boats() {
  const refs = useRef<(Group | null)[]>([])
  const sails = useMemo(
    () => ({ sail: sailGeometry(3.2, 1.6), surf: sailGeometry(1.5, 0.8) }),
    [],
  )
  const sailMats = useMemo(
    () => BOATS.map((b) => new MeshLambertMaterial({ color: b.sail, emissive: b.sail, emissiveIntensity: 0.35, side: DoubleSide })),
    [],
  )

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    // fewer boats out at night
    const visibleAtNight = live.night > 0.7
    BOATS.forEach((b, i) => {
      const g = refs.current[i]
      if (!g) return
      g.position.z -= b.speed * Math.min(dt, 0.1)
      if (g.position.z < -110) g.position.z = 30
      const w = lakeHalfWidth(g.position.z) - 4
      g.position.x = Math.max(-w, Math.min(w, b.x + Math.sin(t * 0.1 + b.phase) * 2))
      g.position.y = Math.sin(t * 1.3 + b.phase) * 0.05
      g.rotation.z = Math.sin(t * 0.9 + b.phase) * 0.06 + (b.kind === 'surf' ? 0.25 : 0.12)
      g.visible = !visibleAtNight || b.kind === 'sail'
    })
  })

  return (
    <>
      {BOATS.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={[b.x, 0, b.z]}
          rotation-y={Math.PI / 2 + 0.25}
        >
          {b.kind === 'sail' ? (
            <>
              <mesh material={hullMat} position={[0, 0.12, 0]}>
                <boxGeometry args={[0.5, 0.28, 2]} />
              </mesh>
              <mesh material={mastMat} position={[0, 1.8, -0.1]}>
                <cylinderGeometry args={[0.025, 0.025, 3.4, 4]} />
              </mesh>
              <mesh geometry={sails.sail} material={sailMats[i]} position={[0, 0, -0.1]} />
            </>
          ) : (
            <>
              <mesh material={hullMat} position={[0, 0.04, 0]}>
                <boxGeometry args={[0.28, 0.06, 1.1]} />
              </mesh>
              <mesh geometry={sails.surf} material={sailMats[i]} position={[0, 0, -0.2]} />
            </>
          )}
        </group>
      ))}
    </>
  )
}
