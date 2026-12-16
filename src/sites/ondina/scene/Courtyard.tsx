import { useLayoutEffect, useMemo, useRef } from 'react'
import { BackSide, BufferAttribute, Color, ConeGeometry, Object3D, Shape, type InstancedMesh } from 'three'
import { POOL } from './journey'
import { C } from './palette'

const DECK_Z0 = -30.5
const DECK_Z1 = -80

function Deck() {
  const W = POOL.halfW
  const z0 = POOL.z + POOL.halfL
  const z1 = POOL.z - POOL.halfL
  const rects: [number, number, number, number][] = [
    // x0, x1, zNear, zFar
    [-30, 30, DECK_Z0, z0],
    [-30, 30, z1, DECK_Z1],
    [-30, POOL.x - W, z0, z1],
    [POOL.x + W, 30, z0, z1],
  ]
  return (
    <group>
      {rects.map(([x0, x1, a, b], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, 0, (a + b) / 2]}>
          <planeGeometry args={[x1 - x0, Math.abs(b - a)]} />
          <meshStandardMaterial color="#ecdcc2" roughness={0.95} />
        </mesh>
      ))}
      {/* white stone coping around the pool */}
      {[
        [0, POOL.z + POOL.halfL + 0.2, W * 2 + 0.8, 0.4],
        [0, POOL.z - POOL.halfL - 0.2, W * 2 + 0.8, 0.4],
        [-W - 0.2, POOL.z, 0.4, POOL.halfL * 2],
        [W + 0.2, POOL.z, 0.4, POOL.halfL * 2],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.04, z]}>
          <boxGeometry args={[w, 0.1, d]} />
          <meshStandardMaterial color="#fbf7ef" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

/** Sun loungers and striped umbrellas along both sides of the pool. */
function Loungers() {
  const beds = useRef<InstancedMesh>(null)
  const backs = useRef<InstancedMesh>(null)
  const poles = useRef<InstancedMesh>(null)
  const tops = useRef<InstancedMesh>(null)
  const rows = useMemo(() => {
    const out: { x: number; z: number; s: number }[] = []
    for (const s of [-1, 1]) for (let z = POOL.z + 8; z > POOL.z - 9.5; z -= 3.4) out.push({ x: s * 6.4, z, s })
    return out
  }, [])
  const stripes = useMemo(() => {
    const g = new ConeGeometry(1.5, 0.6, 12, 1, true).toNonIndexed()
    const pos = g.attributes.position as BufferAttribute
    const col = new Float32Array(pos.count * 3)
    const a = new Color(C.lemon)
    const b = new Color('#fbf7ef')
    // one colour per triangle, picked from its centre angle → crisp stripes
    for (let i = 0; i < pos.count; i += 3) {
      const x = pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)
      const z = pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)
      const k = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 12) % 2
      for (let j = 0; j < 3; j++) (k ? a : b).toArray(col, (i + j) * 3)
    }
    g.setAttribute('color', new BufferAttribute(col, 3))
    return g
  }, [])

  useLayoutEffect(() => {
    const o = new Object3D()
    rows.forEach(({ x, z, s }, i) => {
      o.rotation.set(0, 0, 0)
      o.position.set(x, 0.32, z)
      o.updateMatrix()
      beds.current!.setMatrixAt(i, o.matrix)
      o.position.set(x + s * 0.8, 0.62, z)
      o.rotation.set(0, 0, s * 0.9)
      o.updateMatrix()
      backs.current!.setMatrixAt(i, o.matrix)
      o.rotation.set(0, 0, 0)
      o.position.set(x - s * 0.9, 1.25, z + 1.7)
      o.updateMatrix()
      poles.current!.setMatrixAt(i, o.matrix)
      o.position.set(x - s * 0.9, 2.55, z + 1.7)
      o.updateMatrix()
      tops.current!.setMatrixAt(i, o.matrix)
    })
    ;[beds, backs, poles, tops].forEach((r) => (r.current!.instanceMatrix.needsUpdate = true))
  }, [rows])

  return (
    <>
      <instancedMesh ref={beds} args={[undefined, undefined, rows.length]}>
        <boxGeometry args={[2, 0.18, 0.8]} />
        <meshStandardMaterial color="#fbf7ef" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={backs} args={[undefined, undefined, rows.length]}>
        <boxGeometry args={[0.8, 0.14, 0.8]} />
        <meshStandardMaterial color={C.pool} roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={poles} args={[undefined, undefined, rows.length]}>
        <cylinderGeometry args={[0.04, 0.04, 2.5, 6]} />
        <meshStandardMaterial color={C.ink} />
      </instancedMesh>
      <instancedMesh ref={tops} args={[stripes, undefined, rows.length]}>
        <meshStandardMaterial vertexColors roughness={0.8} side={2} />
      </instancedMesh>
    </>
  )
}

function Cypresses({ count }: { count: number }) {
  const ref = useRef<InstancedMesh>(null)
  const spots = useMemo(() => {
    const out: [number, number, number][] = []
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      // a row along the back wall plus two short rows on the sides
      if (i % 3 === 0) out.push([-13 + (i % 2) * 0.6, 0, -40 - t * 30])
      else if (i % 3 === 1) out.push([13 - (i % 2) * 0.6, 0, -40 - t * 30])
      else out.push([-16 + t * 32, 0, -76])
    }
    return out
  }, [count])
  useLayoutEffect(() => {
    const o = new Object3D()
    spots.forEach(([x, , z], i) => {
      const h = 0.85 + ((i * 37) % 10) / 25
      o.position.set(x, 3.6 * h, z)
      o.scale.set(1, h, 1)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
  }, [spots])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, spots.length]}>
      <coneGeometry args={[0.9, 7.2, 7]} />
      <meshStandardMaterial color={C.leaf} roughness={1} flatShading />
    </instancedMesh>
  )
}

function Walls() {
  return (
    <>
      <mesh position={[0, 1.4, -78]}>
        <boxGeometry args={[40, 2.8, 0.6]} />
        <meshStandardMaterial color={C.terracotta} roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 18, 1.4, -55]}>
          <boxGeometry args={[0.6, 2.8, 46]} />
          <meshStandardMaterial color={C.terracotta} roughness={0.95} />
        </mesh>
      ))}
    </>
  )
}

/** Two flat ridges far away: enough to say "lake mountains" without any download. */
function Mountains() {
  const ridges = useMemo(() => {
    const make = (seed: number, base: number, amp: number) => {
      const s = new Shape()
      s.moveTo(-500, -20)
      for (let x = -500; x <= 500; x += 25) {
        const y = base + Math.sin(x * 0.011 + seed) * amp + Math.sin(x * 0.031 + seed * 2) * amp * 0.35
        s.lineTo(x, Math.max(10, y))
      }
      s.lineTo(500, -20)
      return s
    }
    return [make(1.3, 34, 20), make(4.1, 16, 10)]
  }, [])
  return (
    <>
      <mesh position={[0, 0, -320]}>
        <shapeGeometry args={[ridges[0]]} />
        <meshBasicMaterial color="#9fb6cc" fog={false} />
      </mesh>
      <mesh position={[0, 0, -240]}>
        <shapeGeometry args={[ridges[1]]} />
        <meshBasicMaterial color="#7d9bb2" fog={false} />
      </mesh>
    </>
  )
}

function SkyDome() {
  const uniforms = useMemo(() => ({ top: { value: new Color('#5fb2e6') }, bottom: { value: new Color('#fde7c9') } }), [])
  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[600, 24, 12]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        fog={false}
        uniforms={uniforms}
        vertexShader={`varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 bottom; varying float vY; void main(){ gl_FragColor = vec4(mix(bottom, top, smoothstep(-0.01, 0.22, vY)), 1.0);
          #include <colorspace_fragment>
        }`}
      />
    </mesh>
  )
}

export function Courtyard({ rich }: { rich: boolean }) {
  return (
    <group>
      <SkyDome />
      <Mountains />
      <Deck />
      <Walls />
      <Loungers />
      <Cypresses count={rich ? 30 : 18} />
    </group>
  )
}
