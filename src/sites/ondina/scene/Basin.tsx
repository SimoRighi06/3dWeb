import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial, UniformsLib, UniformsUtils, Vector3 } from 'three'
import { POOL, journey } from './journey'

/**
 * Tiled basin (floor + 4 walls) with animated caustics. It only shows once the
 * water parts, so one cheap shader does tiles, lane line, caustics and lighting.
 */
const vertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  #include <fog_pars_vertex>
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uPart;
  uniform vec3 uTile;
  uniform vec3 uGrout;
  uniform vec3 uLane;
  uniform vec3 uSunDir;
  uniform vec2 uCenter;
  varying vec3 vWorld;
  varying vec3 vNormal;
  #include <fog_pars_fragment>

  float caustic(vec2 p, float t) {
    float c = 0.0;
    c += sin(p.x * 2.1 + sin(p.y * 1.7 + t) * 1.3 + t * 0.7);
    c += sin(p.y * 2.6 + sin(p.x * 1.4 - t * 0.8) * 1.5 - t * 0.6);
    c += sin((p.x + p.y) * 1.6 + t * 0.9);
    return pow(1.0 - abs(c) / 3.0, 9.0);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 a = abs(N);
    vec2 uv = a.y > 0.5 ? vWorld.xz : (a.x > 0.5 ? vWorld.zy : vWorld.xy);
    vec2 g = fract(uv / 0.25);
    float grout = 1.0 - step(0.06, g.x) * step(0.06, g.y);
    vec3 col = mix(uTile, uGrout, grout * 0.85);

    // dark lane line along the centre of the floor, with the classic T at each end
    vec2 local = vWorld.xz - uCenter;
    float lane = a.y > 0.5 ? (1.0 - step(0.16, abs(local.x))) * step(abs(local.y), 9.6) : 0.0;
    lane = max(lane, a.y > 0.5 ? (1.0 - step(0.16, abs(abs(local.y) - 9.6))) * (1.0 - step(0.6, abs(local.x))) : 0.0);
    col = mix(col, uLane, lane);

    float light = 0.55 + 0.45 * max(dot(N, uSunDir), 0.0);
    col *= light;
    // caustics stay while a thin film of water remains, then fade to dry tiles
    float film = 1.0 - uPart * 0.65;
    col += vec3(0.85, 1.0, 1.0) * caustic(vWorld.xz * 1.4 + vWorld.y, uTime * 1.2) * 0.45 * film;

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export function Basin() {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        fog: true,
        uniforms: UniformsUtils.merge([
          UniformsLib.fog,
          {
            uTime: { value: 0 },
            uPart: { value: 0 },
            uTile: { value: new Color('#bfeff0') },
            uGrout: { value: new Color('#7fcbd4') },
            uLane: { value: new Color('#173f7a') },
            uSunDir: { value: new Vector3(-0.35, 0.8, 0.45).normalize() },
            uCenter: { value: [POOL.x, POOL.z] },
          },
        ]),
      }),
    [],
  )
  useFrame(() => {
    material.uniforms.uTime.value = journey.time
    material.uniforms.uPart.value = journey.part
  })

  const { halfW: W, halfL: L, floor } = POOL
  const depth = -floor + 0.02
  const midY = floor / 2
  return (
    <group position={[POOL.x, 0, POOL.z]}>
      <mesh material={material} rotation-x={-Math.PI / 2} position={[0, floor, 0]}>
        <planeGeometry args={[W * 2, L * 2]} />
      </mesh>
      {/* walls face inwards */}
      <mesh material={material} position={[0, midY, -L]}>
        <planeGeometry args={[W * 2, depth]} />
      </mesh>
      <mesh material={material} position={[0, midY, L]} rotation-y={Math.PI}>
        <planeGeometry args={[W * 2, depth]} />
      </mesh>
      <mesh material={material} position={[-W, midY, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[L * 2, depth]} />
      </mesh>
      <mesh material={material} position={[W, midY, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[L * 2, depth]} />
      </mesh>
    </group>
  )
}
