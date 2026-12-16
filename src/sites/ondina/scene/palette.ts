import { Path } from 'three'

/** Ondina colours, shared by every scene component. */
export const C = {
  terracotta: '#c8553d',
  terracottaDeep: '#9e3b27',
  rose: '#f0d3bd',
  cream: '#f7efe2',
  lemon: '#f2c230',
  ink: '#1d1a2b',
  pool: '#1f9aa6',
  brass: '#c9a04a',
  leaf: '#2f5d3a',
}

/** Round-topped opening: straight jambs up to `spring`, then a half circle. */
export function archPath(halfW: number, spring: number, cx = 0) {
  const p = new Path()
  p.moveTo(cx - halfW, 0)
  p.lineTo(cx + halfW, 0)
  p.lineTo(cx + halfW, spring)
  p.absarc(cx, spring, halfW, 0, Math.PI, false)
  p.lineTo(cx - halfW, 0)
  return p
}

