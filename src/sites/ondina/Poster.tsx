/**
 * SVG stand-in for the 3D scene: painted first (fast LCP), and the only image on
 * static / reduced-motion devices. It shows the whole idea in one frame:
 * the hall arch framing the pool, with the water already parted.
 */
export function Poster() {
  return (
    <svg className="poster" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="presentation">
      <defs>
        <linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb2e6" />
          <stop offset="1" stopColor="#fde7c9" />
        </linearGradient>
        <linearGradient id="o-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fd0d4" />
          <stop offset="1" stopColor="#0b5f86" />
        </linearGradient>
        <pattern id="o-check" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#f7efe2" />
          <rect width="40" height="40" fill="#d9785c" />
          <rect x="40" y="40" width="40" height="40" fill="#d9785c" />
        </pattern>
      </defs>
      {/* hall interior */}
      <rect width="1600" height="1000" fill="#f0d3bd" />
      <rect width="1600" height="160" fill="#9e3b27" />
      <path d="M0 1000 L560 640 L1040 640 L1600 1000Z" fill="url(#o-check)" />
      {/* view through the arch */}
      <path d="M640 640 V420 A160 160 0 0 1 960 420 V640Z" fill="url(#o-sky)" />
      <path d="M640 520 L720 500 L800 512 L880 494 L960 508 V560 H640Z" fill="#6f8ea6" />
      <path d="M640 560 H960 V640 H640Z" fill="#ecdcc2" />
      <path d="M690 640 L740 572 L860 572 L910 640Z" fill="url(#o-water)" />
      <path d="M786 640 L792 572 L808 572 L814 640Z" fill="#bfeff0" />
      <path d="M784 640 L790 572" stroke="#fff" strokeWidth="4" />
      <path d="M816 640 L810 572" stroke="#fff" strokeWidth="4" />
      {/* cypresses */}
      <path d="M660 560 L672 470 L684 560Z M920 560 L932 480 L944 560Z" fill="#2f5d3a" />
      {/* back wall arch frame */}
      <path d="M560 640 V160 H1040 V640 H960 V420 A160 160 0 0 0 640 420 V640Z" fill="#c8553d" />
      {/* columns */}
      <g fill="#f7efe2">
        <rect x="380" y="160" width="46" height="680" />
        <rect x="1174" y="160" width="46" height="680" />
        <rect x="160" y="160" width="70" height="840" />
        <rect x="1370" y="160" width="70" height="840" />
      </g>
      <g fill="#f2c230">
        <rect x="368" y="160" width="70" height="30" />
        <rect x="1162" y="160" width="70" height="30" />
        <rect x="140" y="160" width="110" height="40" />
        <rect x="1350" y="160" width="110" height="40" />
      </g>
      {/* runner */}
      <path d="M760 640 L840 640 L960 1000 L640 1000Z" fill="#1f9aa6" />
      {/* lamps */}
      <g fill="#fff3d1">
        <circle cx="800" cy="300" r="26" />
        <circle cx="800" cy="240" r="16" />
      </g>
      {/* desk */}
      <path d="M1040 640 L1240 600 L1240 760 L1040 720Z" fill="#f2c230" />
      <path d="M1032 636 L1250 594 L1250 606 L1032 648Z" fill="#1d1a2b" />
    </svg>
  )
}
