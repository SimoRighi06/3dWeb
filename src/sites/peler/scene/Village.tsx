import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, InstancedMesh,
  MeshLambertMaterial, Object3D, PointsMaterial,
} from 'three'
import { HOTEL, NORTH_SHORE_Z, lakeHalfWidth, rng, terrainHeight } from './world'
import { live } from './live'

const PLASTER = ['#efe4d2', '#e8cfa9', '#f1dcc4', '#d9b48a', '#f3ece0', '#e2a87e']

/**
 * The village on the north shore (houses + evening lights) and the
 * cypresses/olive trees that make the landscape read as "Garda".
 */
export function Village({ density }: { density: number }) {
  const houses = useRef<InstancedMesh>(null)
  const cypresses = useRef<InstancedMesh>(null)
  const olives = useRef<InstancedMesh>(null)

  const data = useMemo(() => {
    const r = rng(7)
    const houseList: { x: number; y: number; z: number; s: number; rot: number; c: string }[] = []
    const lights: number[] = []
    let guard = 0
    while (houseList.length < 110 * density && guard++ < 6000) {
      const x = (r() - 0.5) * 90
      const z = NORTH_SHORE_Z + 1.5 + r() * 26
      const y = terrainHeight(x, z)
      if (y < 0.5 || y > 9) continue
      const s = 0.8 + r() * 0.9
      houseList.push({ x, y, z, s, rot: (r() - 0.5) * 0.5, c: PLASTER[Math.floor(r() * PLASTER.length)] })
      if (r() > 0.35) lights.push(x + (r() - 0.5) * 0.6, y + s * 0.9, z - 0.8 * s)
    }
    // lungolago street lamps
    for (let x = -40; x <= 40; x += 2.2) lights.push(x, 1.4, NORTH_SHORE_Z + 0.8)
    // lights scattered on the slopes along the lake (hamlets)
    for (let i = 0; i < 160 * density; i++) {
      const z = 20 - r() * 170
      const side = r() > 0.5 ? 1 : -1
      const x = side * (lakeHalfWidth(z) + 2 + r() * 12)
      const y = terrainHeight(x, z)
      if (y > 0.4 && y < 18) lights.push(x, y + 0.6, z)
    }

    const trees: { x: number; y: number; z: number; s: number; kind: 'cypress' | 'olive' }[] = []
    guard = 0
    while (trees.length < 420 * density && guard++ < 20000) {
      const z = NORTH_SHORE_Z + 25 - r() * 190
      const side = r() > 0.5 ? 1 : -1
      const x = side * (lakeHalfWidth(z) + r() * 20)
      const y = terrainHeight(x, z)
      if (y < 0.55 || y > 14) continue
      // keep the hotel terrace clear
      if (Math.hypot(x - HOTEL.x, z - HOTEL.z) < 9) continue
      trees.push({ x, y, z, s: 0.7 + r() * 0.8, kind: r() > 0.45 ? 'cypress' : 'olive' })
    }
    // a framed cypress alley behind the hotel
    for (let i = 0; i < 6; i++) trees.push({ x: HOTEL.x - 7, y: HOTEL.y, z: HOTEL.z - 5 + i * 2, s: 1.3, kind: 'cypress' })

    return { houseList, lights: new Float32Array(lights), trees }
  }, [density])

  const counts = useMemo(
    () => ({
      cypress: data.trees.filter((t) => t.kind === 'cypress').length,
      olive: data.trees.filter((t) => t.kind === 'olive').length,
    }),
    [data],
  )

  useLayoutEffect(() => {
    const o = new Object3D()
    const c = new Color()
    data.houseList.forEach((h, i) => {
      o.position.set(h.x, h.y + h.s * 0.6, h.z)
      o.rotation.set(0, h.rot, 0)
      o.scale.set(h.s * 1.3, h.s * 1.2, h.s)
      o.updateMatrix()
      houses.current!.setMatrixAt(i, o.matrix)
      houses.current!.setColorAt(i, c.set(h.c))
    })
    houses.current!.instanceMatrix.needsUpdate = true
    if (houses.current!.instanceColor) houses.current!.instanceColor.needsUpdate = true

    let ci = 0
    let oi = 0
    data.trees.forEach((t) => {
      if (t.kind === 'cypress') {
        o.position.set(t.x, t.y + 1.4 * t.s, t.z)
        o.rotation.set(0, 0, 0)
        o.scale.set(t.s, t.s, t.s)
        o.updateMatrix()
        cypresses.current!.setMatrixAt(ci++, o.matrix)
      } else {
        o.position.set(t.x, t.y + 0.45 * t.s, t.z)
        o.rotation.set(0, t.x, 0)
        o.scale.set(t.s * 1.2, t.s * 0.8, t.s * 1.2)
        o.updateMatrix()
        olives.current!.setMatrixAt(oi++, o.matrix)
      }
    })
    cypresses.current!.instanceMatrix.needsUpdate = true
    olives.current!.instanceMatrix.needsUpdate = true
  }, [data])

  const lightGeo = useMemo(() => {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(data.lights, 3))
    return g
  }, [data])
  const lightMat = useMemo(
    () =>
      new PointsMaterial({
        color: '#ffcc80', size: 0.55, sizeAttenuation: true, transparent: true,
        opacity: 0, depthWrite: false, blending: AdditiveBlending, fog: false,
      }),
    [],
  )
  const houseMat = useMemo(() => new MeshLambertMaterial({ color: '#ffffff' }), [])
  const cypressMat = useMemo(() => new MeshLambertMaterial({ color: '#2f4a33', flatShading: true }), [])
  const oliveMat = useMemo(() => new MeshLambertMaterial({ color: '#7d8c64', flatShading: true }), [])

  useFrame(() => {
    lightMat.opacity = Math.min(1, Math.max(0, (live.night - 0.05) * 1.6))
  })

  return (
    <>
      <instancedMesh ref={houses} args={[undefined, houseMat, data.houseList.length]}>
        <boxGeometry args={[1, 1.2, 1]} />
      </instancedMesh>
      <instancedMesh ref={cypresses} args={[undefined, cypressMat, counts.cypress]}>
        <coneGeometry args={[0.32, 2.8, 6]} />
      </instancedMesh>
      <instancedMesh ref={olives} args={[undefined, oliveMat, counts.olive]}>
        <icosahedronGeometry args={[0.6, 0]} />
      </instancedMesh>
      <points geometry={lightGeo} material={lightMat} />
    </>
  )
}
