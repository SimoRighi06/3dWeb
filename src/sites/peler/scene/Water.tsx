import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { ShaderMaterial, UniformsLib, UniformsUtils } from 'three'
import { WORLD } from './world'
import { live } from './live'

const vertex = /* glsl */ `
  varying vec3 vWorld;
  #include <fog_pars_vertex>
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uNight;
  uniform vec3 uWater;
  uniform vec3 uZenith;
  uniform vec3 uHorizon;
  uniform vec3 uSun;
  uniform vec3 uSunDir;
  varying vec3 vWorld;
  #include <fog_pars_fragment>

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  // wind ripples drift north→south (the Pelèr) – cheap 3-octave noise
  float waves(vec2 p) {
    float t = uTime;
    return noise(p * 0.32 + vec2(0.05 * t, 0.16 * t)) * 0.6
         + noise(p * 1.05 + vec2(-0.12 * t, 0.3 * t)) * 0.3
         + noise(p * 3.2 + vec2(0.2 * t, 0.55 * t)) * 0.1;
  }

  void main() {
    vec2 p = vWorld.xz;
    float e = 0.12;
    float h = waves(p);
    vec3 n = normalize(vec3((h - waves(p + vec2(e, 0.0))) * 2.4, 1.0, (h - waves(p + vec2(0.0, e))) * 2.4));
    vec3 V = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
    vec3 R = reflect(-V, n);
    vec3 sky = mix(uHorizon, uZenith, clamp(R.y * 1.6, 0.0, 1.0));
    vec3 col = mix(uWater, sky, 0.18 + 0.72 * fres);
    float sd = max(dot(R, uSunDir), 0.0);
    col += uSun * (pow(sd, 220.0) * 2.6 + pow(sd, 22.0) * 0.22);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

export function Water() {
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
            uNight: { value: 0 },
            uWater: { value: live.water },
            uZenith: { value: live.zenith },
            uHorizon: { value: live.horizon },
            uSun: { value: live.sun },
            uSunDir: { value: live.sunDir },
          },
        ]),
      }),
    [],
  )

  useFrame((_, dt) => {
    const u = material.uniforms
    u.uTime.value += Math.min(dt, 0.1)
    u.uNight.value = live.night
    // UniformsUtils.merge clones values → copy live colours in
    u.uWater.value.copy(live.water)
    u.uZenith.value.copy(live.zenith)
    u.uHorizon.value.copy(live.horizon)
    u.uSun.value.copy(live.sun).multiplyScalar(live.sunIntensity * 0.6)
    u.uSunDir.value.copy(live.sunDir)
  })

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, WORLD.centerZ]} material={material}>
      <planeGeometry args={[WORLD.width, WORLD.depth, 1, 1]} />
    </mesh>
  )
}
