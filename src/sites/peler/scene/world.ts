/**
 * Procedural geography of a stylised northern Lake Garda:
 * a narrow, fjord-like lake between steep mountains that opens and flattens
 * towards the south. Everything is generated – zero model downloads.
 *
 * Axes: the lake runs along -Z (south). The north shore (Torbole) is at z≈36.
 */

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

/** deterministic PRNG so the landscape is identical on every visit */
export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash(x: number, y: number) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return h - Math.floor(h)
}

function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy)
  const b = hash(ix + 1, iy)
  const c = hash(ix, iy + 1)
  const d = hash(ix + 1, iy + 1)
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy)
}

function fbm(x: number, y: number, oct = 5) {
  let v = 0
  let a = 0.5
  let norm = 0
  for (let i = 0; i < oct; i++) {
    v += a * noise(x, y)
    norm += a
    x *= 2.03
    y *= 2.03
    a *= 0.5
  }
  return v / norm
}

function ridged(x: number, y: number, oct = 4) {
  let v = 0
  let a = 0.5
  let norm = 0
  for (let i = 0; i < oct; i++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1)
    v += a * n * n
    norm += a
    x *= 2.1
    y *= 2.1
    a *= 0.5
  }
  return v / norm
}

export const NORTH_SHORE_Z = 36
export const WORLD = { width: 340, depth: 420, centerZ: -130 }

export function lakeHalfWidth(z: number) {
  const south = smoothstep(-80, -260, z)
  return 17 + 3.5 * Math.sin(z * 0.03 + 1.2) + south * 80
}

/** Hotel sits on a terrace on the west shore, facing the lake. */
const HOTEL_Z = -6
export const HOTEL = { x: -(lakeHalfWidth(HOTEL_Z) + 4.5), y: 0.9, z: HOTEL_Z }

/** Height of the ground (water level = 0). */
export function terrainHeight(x: number, z: number) {
  const d = Math.abs(x) - lakeHalfWidth(z)
  const n = fbm(x * 0.016 + 3.1, z * 0.016)
  const r = ridged(x * 0.03, z * 0.03 + 7.7)

  // lake bed → beach → mountain
  const shore = Math.max(smoothstep(-6, 1.5, d), smoothstep(NORTH_SHORE_Z - 6, NORTH_SHORE_Z + 1, z))
  let h = -4 + shore * 4.7

  const amp = lerp(40, 5, smoothstep(-70, -250, z))
  const sideMountain = smoothstep(3, 30, d)
  const northMountain = smoothstep(NORTH_SHORE_Z + 18, NORTH_SHORE_Z + 70, z)
  const m = Math.max(sideMountain, northMountain)
  h += m * amp * (0.4 + 0.8 * n) + m * r * amp * 0.35

  // flat terrace for the hotel
  const hd = Math.hypot(x - HOTEL.x, z - HOTEL.z)
  const plateau = (1 - smoothstep(8, 15, hd)) * (1 - smoothstep(HOTEL.x + 6, HOTEL.x + 9, x))
  h = lerp(h, HOTEL.y, plateau)

  return h
}

/** 0 (shore) → 1 (summit), used for colouring. */
export function heightMix(h: number) {
  return clamp01(h / 38)
}
