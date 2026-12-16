/**
 * Pure SVG stand-in for the 3D scene: shown first (fast LCP), on weak devices,
 * with reduced motion, or if WebGL fails. Its colours follow the time of day
 * through CSS custom properties set in <PelerSite/>.
 */
export function Poster() {
  return (
    <svg className="poster" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="presentation">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-zenith)' }} />
          <stop offset="0.62" style={{ stopColor: 'var(--c-horizon)' }} />
        </linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--c-horizon)' }} />
          <stop offset="0.25" style={{ stopColor: 'var(--c-water)' }} />
        </linearGradient>
        <radialGradient id="sun">
          <stop offset="0" style={{ stopColor: 'var(--c-sun)', stopOpacity: 1 }} />
          <stop offset="1" style={{ stopColor: 'var(--c-sun)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky)" />
      <circle cx="860" cy="560" r="260" fill="url(#sun)" opacity="0.55" />
      <circle cx="860" cy="560" r="22" style={{ fill: 'var(--c-sun)' }} />
      {/* far ridges (southern hills) */}
      <path d="M560 600 L700 572 L820 590 L940 566 L1060 596 L1060 620 L560 620Z" style={{ fill: 'var(--c-mhigh)' }} opacity="0.6" />
      {/* left: Monte Brione / Rocchetta */}
      <path d="M0 220 L120 180 L230 260 L330 230 L460 380 L560 470 L660 600 L700 640 L0 640Z" style={{ fill: 'var(--c-mhigh)' }} />
      <path d="M0 420 L140 380 L260 450 L420 520 L560 600 L640 660 L0 660Z" style={{ fill: 'var(--c-mlow)' }} />
      {/* right: Monte Baldo */}
      <path d="M1600 160 L1480 200 L1380 170 L1280 260 L1160 360 L1040 470 L940 600 L900 640 L1600 640Z" style={{ fill: 'var(--c-mhigh)' }} />
      <path d="M1600 400 L1460 430 L1320 470 L1180 540 L1020 610 L960 660 L1600 660Z" style={{ fill: 'var(--c-mlow)' }} />
      {/* lake */}
      <rect y="620" width="1600" height="380" fill="url(#lake)" />
      {/* sails */}
      <path d="M760 760 L760 700 L790 760Z" fill="#fbf7ef" opacity="0.9" />
      <path d="M980 700 L980 668 L996 700Z" fill="#fbf7ef" opacity="0.8" />
      <path d="M640 820 L640 790 L655 820Z" fill="#ff6a3d" opacity="0.9" />
    </svg>
  )
}
