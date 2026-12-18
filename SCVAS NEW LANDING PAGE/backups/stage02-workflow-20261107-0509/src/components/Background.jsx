// Layered static background: navy gradient, dot grid, guide lines,
// sweeping horizon arc and floor glow beneath the sculpture.
export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-base" />
      <div className="bg-grid" />
      <div className="bg-guides">
        <span className="guide v1" />
        <span className="guide v2" />
        <span className="guide h1" />
        <span className="guide h2" />
        <span className="cross c1" />
        <span className="cross c2" />
      </div>

      <svg className="bg-arc" viewBox="0 0 1672 941" preserveAspectRatio="none">
        <defs>
          <radialGradient id="arcFill" cx="1450" cy="760" r="900" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2a64d6" stopOpacity="0.42" />
            <stop offset="0.45" stopColor="#123d8a" stopOpacity="0.28" />
            <stop offset="1" stopColor="#0a2342" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="arcStroke" x1="0" y1="0" x2="1672" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3a7bff" stopOpacity="0" />
            <stop offset="0.35" stopColor="#3a7bff" stopOpacity="0.35" />
            <stop offset="0.75" stopColor="#8fbaff" stopOpacity="0.8" />
            <stop offset="1" stopColor="#b9d4ff" stopOpacity="0.65" />
          </linearGradient>
          <filter id="arcBlur" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>
        <path d="M -40 960 C 560 880, 1180 700, 1720 300 L 1720 960 Z" fill="url(#arcFill)" />
        <path d="M -40 960 C 560 880, 1180 700, 1720 300" fill="none" stroke="url(#arcStroke)" strokeWidth="22" filter="url(#arcBlur)" opacity="0.55" />
        <path d="M -40 960 C 560 880, 1180 700, 1720 300" fill="none" stroke="url(#arcStroke)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="bg-floor" />
      <div className="bg-streak" />
      <div className="bg-vignette" />
    </div>
  )
}
