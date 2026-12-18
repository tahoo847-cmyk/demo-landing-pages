// Deep-navy atmosphere behind the canvas: haze, the sweeping horizon arc and a
// faint structural grid. Layers carry data-depth for pointer parallax.
export default function Atmosphere() {
  return (
    <div className="atmo" aria-hidden="true">
      <div className="atmo-base" />
      <div className="atmo-layer" data-depth="0.25">
        <div className="atmo-grid" />
      </div>
      <div className="atmo-layer" data-depth="0.55">
        <svg className="atmo-arc" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="haze" cx="1240" cy="520" r="760" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#1f5fc4" stopOpacity="0.42" />
              <stop offset="0.5" stopColor="#0f3a80" stopOpacity="0.22" />
              <stop offset="1" stopColor="#0a2342" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="arcStroke" x1="290" y1="0" x2="1700" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#3f8cff" stopOpacity="0" />
              <stop offset="0.25" stopColor="#4fa3ff" stopOpacity="0.75" />
              <stop offset="0.6" stopColor="#9fd8ff" stopOpacity="0.9" />
              <stop offset="1" stopColor="#66d9ef" stopOpacity="0.55" />
            </linearGradient>
            <filter id="arcGlow" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="9" />
            </filter>
          </defs>
          {/* lit sky inside the arc */}
          <path
            className="arc-fill"
            d="M290 790 C 560 470, 940 205, 1320 150 C 1480 128, 1600 150, 1740 196 L 1740 960 L 290 960 Z"
            fill="url(#haze)"
          />
          <path
            className="arc-glow"
            d="M290 790 C 560 470, 940 205, 1320 150 C 1480 128, 1600 150, 1740 196"
            fill="none"
            stroke="url(#arcStroke)"
            strokeWidth="18"
            filter="url(#arcGlow)"
            opacity="0.5"
            pathLength="1"
          />
          <path
            className="arc-line"
            d="M290 790 C 560 470, 940 205, 1320 150 C 1480 128, 1600 150, 1740 196"
            fill="none"
            stroke="url(#arcStroke)"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
            pathLength="1"
          />
        </svg>
      </div>
      <div className="atmo-vignette" />
    </div>
  )
}
