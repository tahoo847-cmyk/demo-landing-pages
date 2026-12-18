/**
 * Lightweight static stand-in for the WebGL sculpture.
 * Shown while the 3D chunk loads, when WebGL is unavailable,
 * or when the device can't hold a smooth frame rate.
 */
const BLADES = [
  { y: 40, fill: 'url(#fb-silver)' },
  { y: 150, fill: 'url(#fb-blue)' },
  { y: 260, fill: 'url(#fb-deep)' },
  { y: 370, fill: 'url(#fb-blue)' },
]

export default function HeroFallback({ visible }) {
  return (
    <div className={`hero__fallback${visible ? '' : ' is-hidden'}`}>
      <svg viewBox="0 0 600 560" preserveAspectRatio="xMidYMid meet" role="presentation">
        <defs>
          <linearGradient id="fb-silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef3fa" />
            <stop offset=".45" stopColor="#9fb3cf" />
            <stop offset="1" stopColor="#2a4774" />
          </linearGradient>
          <linearGradient id="fb-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8fa9da" />
            <stop offset=".5" stopColor="#3e6fa8" />
            <stop offset="1" stopColor="#0e2a47" />
          </linearGradient>
          <linearGradient id="fb-deep" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a6fb5" />
            <stop offset=".55" stopColor="#1f3f73" />
            <stop offset="1" stopColor="#0b1e34" />
          </linearGradient>
          <linearGradient id="fb-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#66d9ef" stopOpacity="0" />
            <stop offset=".5" stopColor="#66d9ef" stopOpacity=".55" />
            <stop offset="1" stopColor="#66d9ef" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="fb-halo" cx=".5" cy=".5" r=".5">
            <stop offset="0" stopColor="#3e6fa8" stopOpacity=".45" />
            <stop offset="1" stopColor="#3e6fa8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="300" cy="290" rx="290" ry="250" fill="url(#fb-halo)" />
        <g transform="translate(70 0) skewY(-16)">
          {BLADES.map((b, i) => (
            <g key={i} transform={`translate(${i * 18} ${b.y + 90})`}>
              <rect width="420" height="78" rx="6" fill={b.fill} opacity=".92" />
              <rect y="0" width="420" height="1.5" fill="url(#fb-edge)" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  )
}
