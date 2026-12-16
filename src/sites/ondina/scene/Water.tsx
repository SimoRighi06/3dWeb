import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  PlaneGeometry,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from 'three'
import { POOL, journey } from './journey'

/**
 * The pool water is a single dense plane. In the vertex shader every vertex is
 * pushed away from the centre line and dropped to the basin floor near it, so the
 * surface folds into two curved walls of water: the pool "parts" left and right.
 * Normals come from screen-space derivatives (no extra attributes needed).
 */
const vertex = /* glsl */ `
  uniform float uPart;
  uniform float uTime;
  uniform float uH;
  uniform float uGap;
  uniform float uWall;
  uniform float uDepth;
  varying vec3 vWorld;
  varying float vSide;
  varying float vCrest;
  varying float vSubmerged;
  #include <fog_pars_vertex>

  void main() {
    vec3 pos = position;
    float s = pos.x < 0.0 ? -1.0 : 1.0;
    float u = abs(pos.x);
    float w = uGap * uPart;
    float drop = 1.0 - smoothstep(0.0, uWall, u);
    float crest = exp(-pow((u - uWall) / 0.22, 2.0)) * 0.38;

    // calm ripples everywhere, a faster shimmer running down the walls
    float rip = (sin(pos.z * 1.7 + uTime * 1.6 + u * 0.8) + sin(u * 2.3 - uTime * 1.2 + pos.z * 0.6)) * 0.012;
    rip *= 1.0 - drop * uPart;
    float shimmer = sin(pos.z * 2.6 - uTime * 3.2 + u * 9.0) * 0.05 * drop * uPart;

    pos.x = s * (w + u * (uH - w) / uH) + shimmer * s;
    pos.y = uPart * (-uDepth * drop + crest) + rip;

    vSide = s;
    vCrest = crest * uPart;
    vSubmerged = clamp(-pos.y / uDepth, 0.0, 1.0);

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorld = wp.xyz;
    vec4 mvPosition = viewMatrix * wp;
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uPart;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uSky;
  uniform vec3 uSunDir;
  varying vec3 vWorld;
  varying float vSide;
  varying float vCrest;
  varying float vSubmerged;
  #include <fog_pars_fragment>

  void main() {
    // the triangles bridging the two halves span the open corridor: drop them
    if (uPart > 0.002 && abs(vSide) < 0.98) discard;

    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 V = normalize(cameraPosition - vWorld);
    if (dot(n, V) < 0.0) n = -n;

    // small moving facets so the flat pool sparkles
    float t = uTime;
    vec2 q = vWorld.xz;
    n.x += (sin(q.x * 5.1 + t * 1.3) + sin(q.y * 3.7 - t * 1.1)) * 0.035;
    n.z += (sin(q.y * 4.4 + t * 1.7) + sin(q.x * 2.9 + q.y - t)) * 0.035;
    n = normalize(n);

    float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
    vec3 col = mix(uShallow, uDeep, smoothstep(0.0, 1.0, vSubmerged));

    // light bands travelling down the walls of water
    float band = sin(vWorld.z * 2.2 + sin(vWorld.y * 3.0 + t * 1.4) * 1.6 - t * 1.5);
    col += pow(max(band, 0.0), 10.0) * 0.28 * vSubmerged;

    col = mix(col, uSky, fres * 0.55);
    vec3 R = reflect(-V, n);
    float sd = max(dot(R, uSunDir), 0.0);
    col += vec3(1.0, 0.97, 0.9) * (pow(sd, 140.0) * 1.4 + pow(sd, 18.0) * 0.08);

    // white foam on the crest of the parted water
    float foam = smoothstep(0.2, 0.34, vCrest) * (0.6 + 0.4 * sin(vWorld.z * 7.0 + t * 4.0));
    col = mix(col, vec3(0.97, 0.99, 1.0), clamp(foam, 0.0, 1.0) * 0.85);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`

function makeWaterGeometry(segX: number, segZ: number) {
  const g = new PlaneGeometry(POOL.halfW * 2, POOL.halfL * 2, segX, segZ)
  g.rotateX(-Math.PI / 2)
  // pack vertices towards the centre line, where the wall needs the detail
  const pos = g.attributes.position as BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / POOL.halfW
    pos.setX(i, Math.sign(x) * Math.pow(Math.abs(x), 1.7) * POOL.halfW)
  }
  return g
}

export function Water({ detail }: { detail: 'high' | 'low' }) {
  // odd X segment count → no vertex exactly on the centre line
  const geometry = useMemo(() => (detail === 'high' ? makeWaterGeometry(161, 70) : makeWaterGeometry(91, 36)), [detail])
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        fog: true,
        side: DoubleSide,
        uniforms: UniformsUtils.merge([
          UniformsLib.fog,
          {
            uPart: { value: 0 },
            uTime: { value: 0 },
            uH: { value: POOL.halfW },
            uGap: { value: POOL.gap },
            uWall: { value: POOL.wall },
            uDepth: { value: POOL.surface - POOL.floor },
            uShallow: { value: new Color('#3fd0d4') },
            uDeep: { value: new Color('#0b5f86') },
            uSky: { value: new Color('#d9f3ff') },
            uSunDir: { value: new Vector3(-0.35, 0.8, 0.45).normalize() },
          },
        ]),
      }),
    [],
  )

  useFrame(() => {
    material.uniforms.uPart.value = journey.part
    material.uniforms.uTime.value = journey.time
  })

  return <mesh geometry={geometry} material={material} position={[POOL.x, POOL.surface, POOL.z]} frustumCulled={false} />
}

/* ---------- spray thrown up while the water opens ---------- */

const sprayVertex = /* glsl */ `
  attribute vec3 seed;
  uniform float uPart;
  uniform float uTime;
  uniform float uGap;
  uniform float uSize;
  varying float vAlpha;
  void main() {
    float life = fract(uTime * (0.5 + seed.y * 0.5) + seed.x);
    float side = seed.z < 0.5 ? -1.0 : 1.0;
    float w = uGap * uPart;
    vec3 p = vec3(
      side * (w + 0.15 + life * (0.3 + seed.y * 0.5)),
      0.25 + life * (1.6 * seed.y + 0.4) - life * life * 1.4,
      position.z
    );
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float burst = sin(3.14159 * clamp(uPart, 0.0, 1.0));
    vAlpha = (1.0 - life) * burst;
    gl_PointSize = uSize * (0.6 + seed.y) / -mv.z;
  }
`
const sprayFragment = /* glsl */ `
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;
    gl_FragColor = vec4(vec3(0.92, 0.98, 1.0), vAlpha * (1.0 - d * 4.0) * 0.8);
  }
`

/** Deterministic 0–1 noise, so the spray looks the same on every visit. */
const hash = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return x - Math.floor(x)
}

export function Spray({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const g = new BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 2] = (hash(i, 0) * 2 - 1) * POOL.halfL * 0.95
      seed[i * 3] = hash(i, 1)
      seed[i * 3 + 1] = hash(i, 2)
      seed[i * 3 + 2] = hash(i, 3)
    }
    g.setAttribute('position', new BufferAttribute(pos, 3))
    g.setAttribute('seed', new BufferAttribute(seed, 3))
    return g
  }, [count])
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: sprayVertex,
        fragmentShader: sprayFragment,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uPart: { value: 0 }, uTime: { value: 0 }, uGap: { value: POOL.gap }, uSize: { value: 90 } },
      }),
    [],
  )
  useFrame(({ gl }) => {
    material.uniforms.uPart.value = journey.part
    material.uniforms.uTime.value = journey.time
    material.uniforms.uSize.value = 90 * gl.getPixelRatio()
  })
  return <points geometry={geometry} material={material} position={[POOL.x, POOL.surface, POOL.z]} frustumCulled={false} />
}
