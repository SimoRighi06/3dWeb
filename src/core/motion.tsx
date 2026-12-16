import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { detectQuality, type QualityTier } from './quality'

/**
 * Motion preference:
 *  - 'auto' follows the OS `prefers-reduced-motion` setting
 *  - 'on' / 'off' is an explicit choice from the in-page toggle (persisted)
 */
export type MotionPref = 'auto' | 'on' | 'off'

type MotionContextValue = {
  tier: QualityTier
  /** true when the WebGL scene should run */
  enable3D: boolean
  /** true when smooth scroll + reveal animations should run */
  animate: boolean
  pref: MotionPref
  setPref: (p: MotionPref) => void
  /** called by the Stage if the real frame rate is too low */
  downgrade: () => void
}

const MotionContext = createContext<MotionContextValue | null>(null)
const STORAGE_KEY = 'motion-pref'

function readPref(): MotionPref {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'on' || v === 'off' ? v : 'auto'
  } catch {
    return 'auto'
  }
}

function useReducedMotionQuery() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotionQuery()
  const [pref, setPrefState] = useState<MotionPref>(readPref)
  const [tier, setTier] = useState<QualityTier>(detectQuality)

  const value = useMemo<MotionContextValue>(() => {
    const animate = pref === 'on' || (pref === 'auto' && !reduced)
    return {
      tier,
      animate,
      enable3D: animate && tier !== 'static',
      pref,
      setPref: (p) => {
        setPrefState(p)
        try {
          if (p === 'auto') localStorage.removeItem(STORAGE_KEY)
          else localStorage.setItem(STORAGE_KEY, p)
        } catch {
          /* private mode – ignore */
        }
      },
      // a tier forced with ?quality= (tests, screenshots) is never downgraded
      downgrade: () => {
        if (new URLSearchParams(window.location.search).has('quality')) return
        setTier((t) => (t === 'high' ? 'low' : 'static'))
      },
    }
  }, [pref, reduced, tier])

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}

export function useMotion() {
  const ctx = useContext(MotionContext)
  if (!ctx) throw new Error('useMotion must be used inside <MotionProvider>')
  return ctx
}
