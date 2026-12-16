import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BackSide, Mesh, ShaderMaterial } from 'three'
import { live } from './live'

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  uniform float uNight;
  varying vec3 vDir;

  float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }

  void main() {
    vec3 d = normalize(vDir);
    float y = d.y;
    vec3 col = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.5));
    float s = max(dot(d, uSunDir), 0.0);
    // disc + halo (moon at night: smaller halo)
    col += uSun * (smoothstep(0.9993, 0.9996, s) * 2.0 + pow(s, 14.0) * 0.4 * (1.0 - uNight * 0.7));

    // procedural stars, only at night and above the ridge line
    vec3 g = d * 260.0;
    vec3 cell = floor(g);
    float star = step(0.9965, hash(cell));
    float tw = 0.6 + 0.4 * sin(hash(cell + 1.0) * 40.0);
    float dist = length(fract(g) - 0.5);
    col += vec3(star * smoothstep(0.35, 0.0, dist) * tw * uNight * smoothstep(0.05, 0.3, y));

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

export function Sky() {
  const ref = useRef<Mesh>(null)
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        side: BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith: { value: live.zenith },
          uHorizon: { value: live.horizon },
          uSun: { value: live.sun },
          uSunDir: { value: live.sunDir },
          uNight: { value: 0 },
        },
      }),
    [],
  )
  useFrame(({ camera }) => {
    material.uniforms.uNight.value = live.night
    ref.current?.position.copy(camera.position)
  })
  return (
    <mesh ref={ref} material={material} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[600, 32, 16]} />
    </mesh>
  )
}
