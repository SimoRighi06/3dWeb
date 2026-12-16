/**
 * Device capability detection.
 *
 * - `high`   : desktop-class GPU/CPU → full scene, DPR up to 2
 * - `low`    : phones, tablets, mid laptops → lighter geometry, DPR ≤ 1.5
 * - `static` : no WebGL, Save-Data, very weak hardware → SVG poster only
 *
 * The runtime PerformanceMonitor (see Stage.tsx) can still downgrade a tier
 * if the real frame rate turns out to be poor.
 */
export type QualityTier = 'high' | 'low' | 'static'

type NavigatorWithHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean; effectiveType?: string }
}

export function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function detectQuality(): QualityTier {
  if (typeof window === 'undefined') return 'static'

  const forced = new URLSearchParams(window.location.search).get('quality')
  if (forced === 'high' || forced === 'low' || forced === 'static') return forced

  if (!hasWebGL()) return 'static'

  const nav = navigator as NavigatorWithHints
  const conn = nav.connection
  if (conn?.saveData) return 'static'
  if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return 'static'

  const memory = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 8
  if (memory <= 2 || cores <= 2) return 'static'

  const coarse = window.matchMedia('(pointer: coarse)').matches
  const small = window.innerWidth < 900
  if (coarse || small || memory <= 4 || cores <= 4) return 'low'

  return 'high'
}

export const qualitySettings = {
  high: { dpr: [1, 2] as [number, number], terrainSegments: 220, antialias: true },
  low: { dpr: [1, 1.5] as [number, number], terrainSegments: 120, antialias: false },
  static: { dpr: [1, 1] as [number, number], terrainSegments: 0, antialias: false },
} satisfies Record<QualityTier, { dpr: [number, number]; terrainSegments: number; antialias: boolean }>
