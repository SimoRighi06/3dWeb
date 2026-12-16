import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  Object3D,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  type InstancedMesh,
  type Mesh,
} from 'three'
import { HALL, journey } from './journey'
import { C, archPath } from './palette'

function archShape(halfW: number, spring: number) {
  const s = new Shape()
  s.moveTo(-halfW, 0)
  s.lineTo(halfW, 0)
  s.lineTo(halfW, spring)
  s.absarc(0, spring, halfW, 0, Math.PI, false)
  s.lineTo(-halfW, 0)
  return s
}

/** Wall with an arched hole, extruded so the opening has real depth. */
function wallWithArch(halfW: number, height: number, holeHalfW: number, spring: number) {
  const s = new Shape()
  s.moveTo(-halfW, 0)
  s.lineTo(halfW, 0)
  s.lineTo(halfW, height)
  s.lineTo(-halfW, height)
  s.lineTo(-halfW, 0)
  s.holes.push(archPath(holeHalfW, spring))
  return s
}

function useCheckerTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    g.fillStyle = C.cream
    g.fillRect(0, 0, 64, 64)
    g.fillStyle = '#d9785c'
    g.fillRect(0, 0, 32, 32)
    g.fillRect(32, 32, 32, 32)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    t.wrapS = t.wrapT = RepeatWrapping
    t.repeat.set(13 / 2.4, 36 / 2.4)
    t.anisotropy = 4
    return t
  }, [])
}

const COLUMN_Z = [-4, -10, -16, -22, -28]

function Columns() {
  const shafts = useRef<InstancedMesh>(null)
  const caps = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new Object3D()
    let i = 0
    for (const x of [-4.2, 4.2]) {
      for (const z of COLUMN_Z) {
        o.position.set(x, 4.1, z)
        o.updateMatrix()
        shafts.current!.setMatrixAt(i, o.matrix)
        o.position.set(x, 8.45, z)
        o.updateMatrix()
        caps.current!.setMatrixAt(i, o.matrix)
        i++
      }
    }
    shafts.current!.instanceMatrix.needsUpdate = true
    caps.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <>
      <instancedMesh ref={shafts} args={[undefined, undefined, 10]}>
        <cylinderGeometry args={[0.36, 0.42, 8.2, 20]} />
        <meshStandardMaterial color={C.cream} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={caps} args={[undefined, undefined, 10]}>
        <boxGeometry args={[1.1, 0.5, 1.1]} />
        <meshStandardMaterial color={C.lemon} roughness={0.6} />
      </instancedMesh>
    </>
  )
}

function KeyBoard() {
  const keys = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new Object3D()
    let i = 0
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 7; c++) {
        o.position.set(0, 2.2 + r * 0.42, -1.26 + c * 0.42)
        o.updateMatrix()
        keys.current!.setMatrixAt(i++, o.matrix)
      }
    keys.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group position={[HALL.halfW - 0.05, 0, -13]}>
      <mesh position={[0, 2.83, 0]}>
        <boxGeometry args={[0.08, 2.1, 3.4]} />
        <meshStandardMaterial color={C.terracottaDeep} roughness={0.8} />
      </mesh>
      <instancedMesh ref={keys} args={[undefined, undefined, 28]} position={[-0.08, 0, 0]}>
        <boxGeometry args={[0.06, 0.22, 0.12]} />
        <meshStandardMaterial color={C.brass} metalness={0.6} roughness={0.35} />
      </instancedMesh>
    </group>
  )
}

function Desk() {
  return (
    <group position={[2.7, 0, -13]}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.9, 1.1, 3.2]} />
        <meshStandardMaterial color={C.lemon} roughness={0.55} />
      </mesh>
      {[-1.6, 1.6].map((z) => (
        <mesh key={z} position={[0, 0.55, z]}>
          <cylinderGeometry args={[0.45, 0.45, 1.1, 24]} />
          <meshStandardMaterial color={C.lemon} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 1.14, 0]}>
        <boxGeometry args={[1.05, 0.08, 4.3]} />
        <meshStandardMaterial color={C.ink} roughness={0.4} />
      </mesh>
      {/* the bell */}
      <mesh position={[-0.2, 1.25, 0.6]}>
        <sphereGeometry args={[0.12, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={C.brass} metalness={0.7} roughness={0.25} />
      </mesh>
    </group>
  )
}

function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.42, 0.32, 0.8, 16]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color={C.leaf} roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0.3, 2.2, 0.1]}>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color="#3f7a4a" roughness={0.9} flatShading />
      </mesh>
    </group>
  )
}

function Lamps() {
  const globes = useRef<Mesh[]>([])
  useFrame(() => {
    // a slow sway, as if a door had just opened
    const t = journey.time
    globes.current.forEach((g, i) => {
      if (g) g.position.x = Math.sin(t * 0.8 + i) * 0.05
    })
  })
  return (
    <>
      {[-6, -13, -20, -27].map((z, i) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 7.75, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 2.5, 4]} />
            <meshBasicMaterial color={C.ink} />
          </mesh>
          <mesh
            ref={(m) => {
              if (m) globes.current[i] = m
            }}
            position={[0, 6.4, 0]}
          >
            <sphereGeometry args={[0.5, 24, 16]} />
            <meshStandardMaterial color="#fff3d1" emissive="#ffd98a" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
    </>
  )
}

export function Hall() {
  const checker = useCheckerTexture()
  const front = useMemo(() => wallWithArch(22, 16, 4.2, 4.6), [])
  const back = useMemo(() => wallWithArch(HALL.halfW, HALL.height, HALL.archHalfW, HALL.archSpring), [])
  const blind = useMemo(() => archShape(1.4, 3.6), [])
  const L = 36

  return (
    <group>
      {/* floor, from the street (z = 6) to the arch */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 6 - L / 2]}>
        <planeGeometry args={[HALL.halfW * 2, L]} />
        <meshStandardMaterial map={checker} roughness={0.45} />
      </mesh>
      {/* runner leading to the pool */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, -14.6]}>
        <planeGeometry args={[2.9, 29]} />
        <meshStandardMaterial color={C.lemon} roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -14.6]}>
        <planeGeometry args={[2.5, 28.6]} />
        <meshStandardMaterial color={C.pool} roughness={0.9} />
      </mesh>
      {/* street in front of the facade */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 12]}>
        <planeGeometry args={[80, 24]} />
        <meshStandardMaterial color="#e6d4bb" roughness={1} />
      </mesh>

      {/* ceiling + side walls */}
      <mesh rotation-x={Math.PI / 2} position={[0, HALL.height, -15]}>
        <planeGeometry args={[HALL.halfW * 2, 31]} />
        <meshStandardMaterial color={C.terracottaDeep} roughness={1} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * HALL.halfW, HALL.height / 2, -15]} rotation-y={(-s * Math.PI) / 2}>
            <planeGeometry args={[31, HALL.height]} />
            <meshStandardMaterial color={C.rose} roughness={0.95} />
          </mesh>
          {[-7, -13, -19, -25].map((z) =>
            s === 1 && z === -13 ? null : (
              <mesh key={z} position={[s * (HALL.halfW - 0.02), 0, z]} rotation-y={(-s * Math.PI) / 2}>
                <shapeGeometry args={[blind, 16]} />
                <meshStandardMaterial color={C.terracotta} roughness={0.95} />
              </mesh>
            ),
          )}
        </group>
      ))}

      {/* facade with the big entrance arch */}
      <mesh position={[0, 0, 0.6]}>
        <extrudeGeometry args={[front, { depth: 0.9, bevelEnabled: false, curveSegments: 32 }]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.9} />
      </mesh>
      {/* back wall: the arch that opens onto the pool */}
      <mesh position={[0, 0, -31.2]}>
        <extrudeGeometry args={[back, { depth: 1.2, bevelEnabled: false, curveSegments: 32 }]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.9} />
      </mesh>

      <Columns />
      <Desk />
      <KeyBoard />
      <Lamps />
      <Plant position={[-2.6, 0, -1.6]} />
      <Plant position={[-5.2, 0, -13]} scale={1.2} />
      <Plant position={[5.3, 0, -28.6]} scale={0.9} />
      <Plant position={[-5.3, 0, -28.6]} scale={0.9} />
    </group>
  )
}
