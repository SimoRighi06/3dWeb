import { useMemo } from 'react'
import { BufferAttribute, MeshLambertMaterial, PlaneGeometry } from 'three'
import { WORLD, heightMix, terrainHeight } from './world'
import { live } from './live'

/** Low-poly, flat-shaded mountains. Colour is mixed on the GPU from the live palette. */
export function Terrain({ segments }: { segments: number }) {
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(WORLD.width, WORLD.depth, segments, Math.round(segments * 1.25))
    g.rotateX(-Math.PI / 2)
    g.translate(0, 0, WORLD.centerZ)
    const pos = g.attributes.position
    const mix = new Float32Array(pos.count)
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const h = terrainHeight(x, z)
      pos.setY(i, h)
      mix[i] = heightMix(h)
    }
    g.setAttribute('aMix', new BufferAttribute(mix, 1))
    g.computeVertexNormals()
    return g
  }, [segments])

  const material = useMemo(() => {
    const m = new MeshLambertMaterial({ flatShading: true })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uLow = { value: live.mountainLow }
      shader.uniforms.uHigh = { value: live.mountainHigh }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aMix;\nvarying float vMix;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uLow;\nuniform vec3 uHigh;\nvarying float vMix;')
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.rgb = mix(uLow, uHigh, smoothstep(0.08, 0.9, vMix));',
        )
    }
    return m
  }, [])

  return <mesh geometry={geometry} material={material} />
}
