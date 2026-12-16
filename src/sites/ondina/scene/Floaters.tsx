import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, MathUtils, SphereGeometry, TorusGeometry, type Group } from 'three'
import { POOL, journey, partedOffset, smoothstep } from './journey'
import { C } from './palette'

/** Paints each triangle of a non-indexed geometry with a colour picked by `pick`. */
function paint(g: BufferGeometry, pick: (x: number, y: number, z: number) => Color) {
  const geo = g.index ? g.toNonIndexed() : g
  const pos = geo.attributes.position as BufferAttribute
  const col = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i += 3) {
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3
    const z = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3
    const c = pick(x, y, z)
    for (let j = 0; j < 3; j++) c.toArray(col, (i + j) * 3)
  }
  geo.setAttribute('color', new BufferAttribute(col, 3))
  geo.computeVertexNormals()
  return geo
}

const red = new Color('#e8483b')
const white = new Color('#fbf7ef')

function useGeometries() {
  return useMemo(() => {
    const ring = paint(new TorusGeometry(0.5, 0.19, 14, 40), (x, y) =>
      Math.floor(((Math.atan2(y, x) + Math.PI) / (Math.PI * 2)) * 8) % 2 ? red : white,
    )
    const ballColors = [C.lemon, '#fbf7ef', C.pool, C.terracotta, '#fbf7ef', '#2c4fa3'].map((c) => new Color(c))
    const ball = paint(new SphereGeometry(0.42, 30, 16), (x, y, z) => {
      if (Math.abs(y) > 0.39) return white
      return ballColors[Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 6) % 6]
    })
    const towel = paint(new CylinderGeometry(0.26, 0.26, 0.95, 24, 8), (_x, y) =>
      Math.floor((y + 0.5) * 7) % 2 ? new Color(C.pool) : white,
    )
    return { ring, ball, towel }
  }, [])
}

function Lemon() {
  return (
    <group scale={[1.25, 1, 1]}>
      <mesh>
        <sphereGeometry args={[0.3, 24, 16]} />
        <meshStandardMaterial color={C.lemon} roughness={0.55} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.3, 0, 0]} rotation-z={(-s * Math.PI) / 2}>
          <coneGeometry args={[0.08, 0.12, 12]} />
          <meshStandardMaterial color={C.lemon} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0.05, 0.27, 0.05]} rotation-z={0.6}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial color="#4f8a3c" roughness={0.8} />
      </mesh>
    </group>
  )
}

function LemonSlice() {
  return (
    <group rotation-x={Math.PI / 2}>
      <mesh>
        <cylinderGeometry args={[0.38, 0.38, 0.08, 32]} />
        <meshStandardMaterial color="#f7e486" roughness={0.6} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.38, 0.045, 8, 40]} />
        <meshStandardMaterial color={C.lemon} roughness={0.5} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[0, 0.045, 0]} rotation-y={(i / 8) * Math.PI}>
          <boxGeometry args={[0.62, 0.01, 0.018]} />
          <meshStandardMaterial color="#fffbea" />
        </mesh>
      ))}
    </group>
  )
}

function RoomKey() {
  return (
    <group>
      <mesh position={[0, 0.42, 0]}>
        <torusGeometry args={[0.15, 0.035, 8, 24]} />
        <meshStandardMaterial color={C.brass} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.62, 8]} />
        <meshStandardMaterial color={C.brass} metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0.07, -0.2, 0]}>
        <boxGeometry args={[0.12, 0.12, 0.04]} />
        <meshStandardMaterial color={C.brass} metalness={0.7} roughness={0.3} />
      </mesh>
      {/* the big tassel tag every hotel key used to have */}
      <mesh position={[0, 0.82, 0]} rotation-z={0.15}>
        <boxGeometry args={[0.36, 0.52, 0.06]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.7} />
      </mesh>
      <mesh position={[0.02, 0.84, 0.035]} rotation-z={0.15}>
        <circleGeometry args={[0.09, 20]} />
        <meshStandardMaterial color="#fbf7ef" />
      </mesh>
    </group>
  )
}

type Item = { node: ReactNode; pos: [number, number, number]; rot: [number, number, number]; speed: number }

/**
 * Hero objects floating in front of the entrance. They bob, follow the pointer,
 * spin when touched, and scatter as soon as the visitor starts scrolling.
 */
function HeroFloaters() {
  const geo = useGeometries()
  const { size } = useThree()
  const groups = useRef<(Group | null)[]>([])
  const spin = useRef<number[]>([])
  const items: Item[] = useMemo(
    () => [
      {
        node: (
          <mesh geometry={geo.ring}>
            <meshStandardMaterial vertexColors roughness={0.35} />
          </mesh>
        ),
        pos: [-2.2, 2.75, 3],
        rot: [1.1, 0.3, 0],
        speed: 0.9,
      },
      { node: <Lemon />, pos: [2.25, 2.95, 2.8], rot: [0.2, 0.5, 0.4], speed: 1.2 },
      { node: <LemonSlice />, pos: [-2.35, 0.75, 3.4], rot: [0.5, 0.2, 0.3], speed: 1.0 },
      {
        node: (
          <mesh geometry={geo.ball}>
            <meshStandardMaterial vertexColors roughness={0.4} />
          </mesh>
        ),
        pos: [2.45, 0.85, 3.1],
        rot: [0.3, 0, 0.2],
        speed: 0.8,
      },
      { node: <RoomKey />, pos: [1.05, 3.25, 3.9], rot: [0.1, 0.4, -0.5], speed: 1.4 },
      {
        node: (
          <mesh geometry={geo.towel}>
            <meshStandardMaterial vertexColors roughness={0.9} />
          </mesh>
        ),
        pos: [-1.05, 3.3, 4.1],
        rot: [0.4, 0, 1.2],
        speed: 1.1,
      },
      { node: <Lemon />, pos: [0.9, 0.45, 4.4], rot: [0.6, 1, 0], speed: 1.3 },
    ],
    [geo],
  )

  useFrame(({ pointer }, dt) => {
    const t = journey.time
    const aspect = size.width / size.height
    const squeeze = MathUtils.clamp(aspect / 1.78, 0.42, 1)
    const stretch = aspect < 0.8 ? 1.35 : 1
    const scatter = smoothstep(0, 0.13, journey.p)
    groups.current.forEach((g, i) => {
      if (!g) return
      const it = items[i]
      g.visible = journey.p < 0.2
      if (!g.visible) return
      const bx = it.pos[0] * squeeze
      const by = 1.8 + (it.pos[1] - 1.8) * stretch
      const dir = Math.atan2(by - 1.8, bx)
      g.position.set(
        bx + Math.cos(dir) * scatter * 5 + pointer.x * 0.12 * (i % 2 ? 1 : -1),
        by + Math.sin(t * it.speed + i) * 0.12 + Math.sin(dir) * scatter * 3 + pointer.y * 0.08,
        it.pos[2] + scatter * 1.5,
      )
      spin.current[i] = MathUtils.damp(spin.current[i] ?? 0, 0, 1.6, dt)
      g.rotation.set(
        it.rot[0] + Math.sin(t * 0.5 + i) * 0.25 + pointer.y * 0.3,
        it.rot[1] + t * 0.25 * it.speed + pointer.x * 0.5 + (g.userData.angle = (g.userData.angle ?? 0) + spin.current[i] * dt),
        it.rot[2],
      )
    })
  })

  return (
    <>
      {items.map((it, i) => (
        <group
          key={i}
          ref={(g) => {
            groups.current[i] = g
          }}
          onPointerOver={() => {
            spin.current[i] = 14
            document.body.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            document.body.style.cursor = ''
          }}
        >
          {it.node}
        </group>
      ))}
    </>
  )
}

/** A rubber ring and a lemon resting on the pool: they ride the water as it parts. */
function PoolFloaters() {
  const geo = useGeometries()
  const ring = useRef<Group>(null)
  const lemon = useRef<Group>(null)
  const out = useMemo(() => ({ u: 0, y: 0 }), [])
  useFrame(() => {
    const t = journey.time
    const place = (g: Group | null, side: number, u: number, z: number, phase: number) => {
      if (!g) return
      partedOffset(u, journey.part, out)
      g.position.set(POOL.x + side * out.u, out.y + 0.08 + Math.sin(t * 1.3 + phase) * 0.03, z)
      g.rotation.z = side * journey.part * 0.25 + Math.sin(t + phase) * 0.05
    }
    place(ring.current, -1, 2.3, POOL.z + 3.5, 0)
    place(lemon.current, 1, 2.8, POOL.z - 4, 2)
  })
  return (
    <>
      <group ref={ring}>
        <mesh geometry={geo.ring} rotation-x={-Math.PI / 2} scale={1.5}>
          <meshStandardMaterial vertexColors roughness={0.35} />
        </mesh>
      </group>
      <group ref={lemon} scale={2.2}>
        <Lemon />
      </group>
    </>
  )
}

export function Floaters() {
  return (
    <>
      <HeroFloaters />
      <PoolFloaters />
    </>
  )
}
