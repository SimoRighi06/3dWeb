/**
 * World layout + per-frame journey state shared by every scene component.
 * Units are metres. The hall runs from the entrance (z = 0) to the arch (z = -30),
 * the pool courtyard is behind it.
 */
export const HALL = { halfW: 6.5, height: 9, depth: 30, archHalfW: 2.8, archSpring: 5 }

export const POOL = {
  x: 0,
  z: -50,
  halfW: 4,
  halfL: 11,
  /** water level and basin floor */
  surface: -0.18,
  floor: -2.4,
  /** half-width of the dry corridor once the water has fully parted */
  gap: 1.7,
  /** how wide (in original water) the curved wall is */
  wall: 0.45,
}

/** Scroll stages, 0 → 1 over the page. Kept in one place so HTML and 3D agree. */
export const STAGES = {
  hallEnd: 0.32,
  partStart: 0.5,
  partEnd: 0.7,
}

export const journey = {
  /** damped scroll progress */
  p: 0,
  /** 0 = calm pool, 1 = water fully parted */
  part: 0,
  /** seconds, clamped delta accumulation */
  time: 0,
  /** 0 above the deck, 1 inside the parted pool */
  depth: 0,
}

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function partAt(p: number) {
  return smoothstep(STAGES.partStart, STAGES.partEnd, p)
}

/**
 * CPU twin of the water vertex shader: where a point of the calm surface that
 * sat `u` metres from the centre line ends up once the water parts.
 * Used to let floating objects ride the moving water.
 */
export function partedOffset(u: number, part: number, out: { u: number; y: number }) {
  const H = POOL.halfW
  const w = POOL.gap * part
  out.u = w + (u * (H - w)) / H
  const drop = 1 - smoothstep(0, POOL.wall, u)
  const crest = Math.exp(-(((u - POOL.wall) / 0.22) ** 2)) * 0.38
  out.y = POOL.surface + part * (-(POOL.surface - POOL.floor) * drop + crest)
  return out
}

/**
 * Camera key frames: at scroll progress `at` the camera sits at `pos` and looks at `look`.
 * Also used by the HTML depth meter, so it lives here (no three.js import).
 */
export const CAMERA_KEYS: { at: number; pos: [number, number, number]; look: [number, number, number] }[] = [
  { at: 0.0, pos: [0, 1.8, 7], look: [0, 2.3, -30] },
  { at: 0.12, pos: [0.4, 1.9, -5], look: [2.6, 1.4, -14] },
  { at: 0.24, pos: [-0.3, 2.1, -18], look: [0, 2.2, -40] },
  { at: 0.34, pos: [0, 2.5, -29], look: [0, 0.2, -48] },
  { at: 0.46, pos: [4.2, 5.6, -35], look: [0, -0.8, -49] },
  { at: 0.58, pos: [0.2, 7.2, -40.5], look: [0, -2, -50] },
  { at: 0.7, pos: [0, 2.4, -42.5], look: [0, -2.1, -52] },
  { at: 0.82, pos: [0, -1.25, -45], look: [0, -1.5, -58] },
  { at: 1.0, pos: [0, -1.35, -53.5], look: [0, -0.4, -66] },
]

/** Maps page progress to the curve parameter (each key frame = one curve point). */
export function curveParam(p: number) {
  const k = CAMERA_KEYS
  const n = k.length - 1
  if (p <= 0) return 0
  if (p >= 1) return 1
  let i = 0
  while (i < n - 1 && p > k[i + 1].at) i++
  const local = (p - k[i].at) / (k[i + 1].at - k[i].at)
  // ease inside each segment so the camera settles on every stop
  const eased = local * local * (3 - 2 * local) * 0.5 + local * 0.5
  return (i + eased) / n
}

/** Camera height at progress p (linear, good enough for the HTML depth meter). */
export function cameraHeightAt(p: number) {
  const k = CAMERA_KEYS
  for (let i = 0; i < k.length - 1; i++) {
    if (p <= k[i + 1].at) {
      const t = (p - k[i].at) / (k[i + 1].at - k[i].at)
      return k[i].pos[1] + (k[i + 1].pos[1] - k[i].pos[1]) * Math.max(0, t)
    }
  }
  return k[k.length - 1].pos[1]
}
