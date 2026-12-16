/**
 * Scroll drives the time of day: alba → giorno → tramonto → notte.
 * Pure TS (no three.js) so the SVG poster can share it.
 */
export type Palette = {
  zenith: string
  horizon: string
  sun: string
  water: string
  fog: string
  mountainLow: string
  mountainHigh: string
  /** sun elevation in degrees */
  sunElevation: number
  /** sun azimuth in degrees, 0 = straight down the lake (south) */
  sunAzimuth: number
  sunIntensity: number
  ambient: number
  /** 0 = day, 1 = full night (stars, lit windows) */
  night: number
}

type Key = { at: number; p: Palette }

export const keys: Key[] = [
  {
    at: 0,
    p: {
      zenith: '#4a5a80', horizon: '#f6c3a4', sun: '#ffc08a', water: '#3a5672', fog: '#e7b9a3',
      mountainLow: '#5d6b5c', mountainHigh: '#a99aa0',
      sunElevation: 6, sunAzimuth: -38, sunIntensity: 1.6, ambient: 0.75, night: 0,
    },
  },
  {
    at: 0.38,
    p: {
      zenith: '#3f7fc0', horizon: '#cfe7f3', sun: '#fff5e6', water: '#24647f', fog: '#bcd9e8',
      mountainLow: '#4f6a4a', mountainHigh: '#b8bcc0',
      sunElevation: 48, sunAzimuth: -5, sunIntensity: 2.4, ambient: 0.9, night: 0,
    },
  },
  {
    at: 0.72,
    p: {
      zenith: '#2c3266', horizon: '#ff9a5c', sun: '#ff8040', water: '#2a3c5c', fog: '#d98a6c',
      mountainLow: '#3e3f4c', mountainHigh: '#8c6c72',
      sunElevation: 4, sunAzimuth: 34, sunIntensity: 1.7, ambient: 0.55, night: 0.15,
    },
  },
  {
    at: 1,
    p: {
      zenith: '#060b1a', horizon: '#1d2a4a', sun: '#9fb4e0', water: '#0b1628', fog: '#152038',
      mountainLow: '#121826', mountainHigh: '#2a3248',
      sunElevation: 32, sunAzimuth: 20, sunIntensity: 0.35, ambient: 0.28, night: 1,
    },
  },
]

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function mixHex(a: string, b: string, t: number) {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t))
  return '#' + ((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1)
}

const smooth = (t: number) => t * t * (3 - 2 * t)

export function paletteAt(progress: number): Palette {
  const p = Math.min(1, Math.max(0, progress))
  let i = 0
  while (i < keys.length - 2 && p > keys[i + 1].at) i++
  const a = keys[i]
  const b = keys[i + 1]
  const t = smooth((p - a.at) / (b.at - a.at))
  const out = {} as Record<string, string | number>
  for (const k of Object.keys(a.p) as (keyof Palette)[]) {
    const va = a.p[k]
    const vb = b.p[k]
    out[k] = typeof va === 'string' ? mixHex(va, vb as string, t) : va + ((vb as number) - va) * t
  }
  return out as unknown as Palette
}

/** Label for the little clock in the UI. */
export function clockAt(progress: number) {
  // 06:00 → 23:30
  const minutes = 6 * 60 + progress * (17.5 * 60)
  const h = Math.floor(minutes / 60)
  const m = Math.floor((minutes % 60) / 15) * 15
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
