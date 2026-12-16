import { Color, Vector3 } from 'three'
import { paletteAt } from '../timeOfDay'

/**
 * Live, per-frame values shared by every scene component.
 * Updated once per frame in <TimeOfDay/>, read by materials in their own useFrame.
 */
export const live = {
  progress: 0,
  zenith: new Color(),
  horizon: new Color(),
  sun: new Color(),
  water: new Color(),
  fog: new Color(),
  mountainLow: new Color(),
  mountainHigh: new Color(),
  sunDir: new Vector3(0, 0.2, -1),
  sunIntensity: 1,
  ambient: 1,
  night: 0,
}

export function updateLive(progress: number) {
  const p = paletteAt(progress)
  live.progress = progress
  live.zenith.set(p.zenith)
  live.horizon.set(p.horizon)
  live.sun.set(p.sun)
  live.water.set(p.water)
  live.fog.set(p.fog)
  live.mountainLow.set(p.mountainLow)
  live.mountainHigh.set(p.mountainHigh)
  const el = (p.sunElevation * Math.PI) / 180
  const az = (p.sunAzimuth * Math.PI) / 180
  live.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize()
  live.sunIntensity = p.sunIntensity
  live.ambient = p.ambient
  live.night = p.night
}

updateLive(0)
