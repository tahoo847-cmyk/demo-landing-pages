// Original placeholder product render (SVG) — replaced by real photography later.
export default function ControllerArt({ body, accent, stick, className = "" }: { body: string; accent: string; stick: string; className?: string }) {
  return (
    <svg viewBox="0 0 400 280" className={className} role="img" aria-label="Controller placeholder">
      <defs>
        <linearGradient id={`g${body}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".18" /></linearGradient>
      </defs>
      <ellipse cx="200" cy="262" rx="150" ry="12" fill="#000" opacity=".12" />
      <path d="M95 60h210c40 0 62 30 74 80l14 62c8 36-28 60-54 34l-40-40H101l-40 40c-26 26-62 2-54-34l14-62c12-50 34-80 74-80z" fill={body} />
      <path d="M95 60h210c40 0 62 30 74 80l14 62c8 36-28 60-54 34l-40-40H101l-40 40c-26 26-62 2-54-34l14-62c12-50 34-80 74-80z" fill={`url(#g${body})`} />
      <circle cx="120" cy="118" r="26" fill={stick} /><circle cx="120" cy="118" r="30" fill="none" stroke={accent} strokeWidth="4" />
      <circle cx="245" cy="170" r="26" fill={stick} /><circle cx="245" cy="170" r="30" fill="none" stroke={accent} strokeWidth="4" />
      <path d="M150 158h14v-14h14v14h14v14h-14v14h-14v-14h-14z" fill={stick} />
      {[[300, 98], [325, 122], [275, 122], [300, 146]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill={accent} />)}
      <circle cx="200" cy="96" r="13" fill="#111" stroke={accent} strokeWidth="3" />
      <rect x="168" y="120" width="14" height="7" rx="3" fill="#111" opacity=".6" /><rect x="218" y="120" width="14" height="7" rx="3" fill="#111" opacity=".6" />
    </svg>
  );
}
