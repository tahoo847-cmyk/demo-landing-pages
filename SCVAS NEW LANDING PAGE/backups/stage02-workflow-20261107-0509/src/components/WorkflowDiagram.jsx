// Section 02 visual: an architectural process schematic of a FICTIONAL
// insurance workflow (Submission → Risk Assessment → Compliance Review →
// Decision). Pure SVG — no WebGL. Every animated element carries a class the
// GapSection timeline targets; layers (.wf-l-*) take pointer parallax.
//
// viewBox 680 × 560
//   0–30    header strip          230–322 workflow lane (panels)
//   50–215  overlay zone (above)  340–450 data zone (below)
//   470–510 state caption         530–550 footnote

export const STAGES = [
  { lines: ['Submission'] },
  { lines: ['Risk', 'Assessment'] },
  { lines: ['Compliance', 'Review'] },
  { lines: ['Decision'] },
]
export const PANEL = { y: 230, w: 128, h: 92, step: 184 }
export const LANE_Y = 276
export const px = (i) => i * PANEL.step // panel left
export const cx = (i) => px(i) + PANEL.w / 2 // panel centre: 64, 248, 432, 616

export const CAPTIONS = [
  'Each stage runs on its own — handoffs break between teams.',
  'An approval branches across owners — no one clearly holds it.',
  'Data keeps accumulating, but never reaches the decision.',
  'One compliance checkpoint depends on every stage at once.',
  'Connected stages, clear ownership, decisions informed by data.',
]

const OWNERS = [
  { x: 190, label: 'Underwriting' },
  { x: 340, label: 'Risk' },
  { x: 490, label: 'Operations' },
]
const DATA = ['Broker data', 'Exposure models', 'Audit logs']

function Connector({ i }) {
  const x1 = px(i) + PANEL.w
  const x2 = px(i + 1)
  const mid = x1 + (x2 - x1) / 2
  const y = LANE_Y
  return (
    <g className="wf-conn">
      <g className="wf-seg-a">
        <line x1={x1} y1={y} x2={mid} y2={y} className="wf-line" />
      </g>
      <g className="wf-seg-b">
        <line x1={mid} y1={y} x2={x2 - 2} y2={y} className="wf-line" />
        <path d={`M${x2 - 7} ${y - 4.5} L${x2 - 1} ${y} L${x2 - 7} ${y + 4.5}`} className="wf-arrow" />
      </g>
      {/* resolved state: flow line drawn over the connector */}
      <line x1={x1} y1={y} x2={x2 - 2} y2={y} className="wf-ok-line" pathLength="1" />
      {/* interruption glyph (state 01) */}
      <g className="wf-brk">
        <line x1={mid - 7} y1={y + 8} x2={mid - 2} y2={y - 8} />
        <line x1={mid + 2} y1={y + 8} x2={mid + 7} y2={y - 8} />
      </g>
    </g>
  )
}

function Panel({ i, stage }) {
  const x = px(i)
  const { y, w, h } = PANEL
  const single = stage.lines.length === 1
  return (
    <g className={`wf-panel wf-panel-${i}`}>
      <g className="wf-panel-in">
        <rect x={x} y={y} width={w} height={h} rx="6" className="wf-box" />
        <text x={x + 12} y={y + 20} className="wf-idx">
          STAGE {String(i + 1).padStart(2, '0')}
        </text>
        <text x={x + 12} y={single ? y + 53 : y + 45} className="wf-title">
          {stage.lines.map((l, k) => (
            <tspan key={l} x={x + 12} dy={k === 0 ? 0 : 17}>
              {l}
            </tspan>
          ))}
        </text>
        <line x1={x + 12} y1={y + 79} x2={x + w - 12} y2={y + 79} className="wf-trk" />
        <g className="wf-trk-fill-g">
          <line x1={x + 12} y1={y + 79} x2={x + w - 12} y2={y + 79} className="wf-trk-fill" />
        </g>
        {/* local loop: the stage working in isolation (state 01) */}
        <g className="wf-loop" transform={`translate(${x + w - 18} ${y + 17})`}>
          <g className="wf-loop-spin">
            <path d="M5.5 0 A5.5 5.5 0 1 1 0 -5.5" />
            <path d="M-2.5 -8 L0.5 -5.5 L-2.5 -3" />
          </g>
        </g>
      </g>
    </g>
  )
}

export default function WorkflowDiagram() {
  return (
    <svg
      className="wf"
      viewBox="0 0 680 560"
      role="img"
      aria-labelledby="wf-title wf-desc"
      preserveAspectRatio="xMidYMid meet"
    >
      <title id="wf-title">Illustrative insurance workflow</title>
      <desc id="wf-desc">
        A conceptual underwriting workflow — Submission, Risk Assessment, Compliance Review and Decision — showing
        where execution breaks down: disconnected handoffs, unclear approval ownership, data that never reaches the
        decision, and a compliance checkpoint that depends on every stage.
      </desc>
      <defs>
        <pattern id="wf-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" className="wf-dot" />
        </pattern>
        <linearGradient id="wf-ok-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#003366" />
          <stop offset="1" stopColor="#007BFF" />
        </linearGradient>
      </defs>

      {/* ---------- back layer: grid + architectural marks ---------- */}
      <g className="wf-l-back">
        <rect x="-20" y="40" width="720" height="420" fill="url(#wf-dots)" className="wf-grid" />
        {[
          [0, 214],
          [680, 214],
          [0, 338],
          [680, 338],
        ].map(([x, y], k) => (
          <g key={k} className="wf-crop" transform={`translate(${x} ${y})`}>
            <line x1={k % 2 ? -10 : 10} y1="0" x2={k % 2 ? -2 : 2} y2="0" />
            <line x1="0" y1={k < 2 ? 10 : -10} x2="0" y2={k < 2 ? 2 : -2} />
          </g>
        ))}
      </g>

      {/* ---------- header ---------- */}
      <g className="wf-head">
        <text x="0" y="14" className="wf-meta">
          ILLUSTRATIVE WORKFLOW
        </text>
        <text x="680" y="14" textAnchor="end" className="wf-meta wf-meta-soft">
          FICTIONAL · COMMERCIAL UNDERWRITING
        </text>
        <line x1="0" y1="28" x2="680" y2="28" className="wf-hair" />
      </g>

      {/* ---------- lane layer ---------- */}
      <g className="wf-l-lane">
        {[0, 1, 2].map((i) => (
          <Connector key={i} i={i} />
        ))}
        {STAGES.map((s, i) => (
          <Panel key={i} i={i} stage={s} />
        ))}

        {/* state 04: compliance panel emphasis */}
        <rect x={px(2) - 3} y={PANEL.y - 3} width={PANEL.w + 6} height={PANEL.h + 6} rx="8" className="wf-focus wf-focus-comp" />
        {/* resolution: decision reached */}
        <g className="wf-done">
          <rect x={px(3)} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="6" className="wf-done-fill" />
          <circle cx={px(3) + PANEL.w - 18} cy={PANEL.y + 17} r="8" className="wf-done-dot" />
          <path d={`M${px(3) + PANEL.w - 22} ${PANEL.y + 17} l3 3 l5 -6`} className="wf-done-tick" />
        </g>
      </g>

      {/* ---------- overlay layer (states) ---------- */}
      <g className="wf-l-over">
        {/* state 01 — disconnected operations */}
        <g className="wf-ov wf-ov1">
          <line x1="156" y1="262" x2="156" y2="196" className="wf-leader" />
          <circle cx="156" cy="196" r="2.5" className="wf-alert-dot" />
          <text x="164" y="200" className="wf-note wf-note-alert">
            Handoff gap
          </text>
          <text x="164" y="216" className="wf-note">
            work re-keyed between teams
          </text>
        </g>

        {/* state 02 — fragmented accountability */}
        <g className="wf-ov wf-ov2">
          <path d="M248 230 V170 H316" className="wf-path wf-path-in" />
          <path d="M311 166 L317 170 L311 174" className="wf-arrow" />
          {OWNERS.map((o) => (
            <g key={o.label} className="wf-owner">
              <line x1="340" y1="148" x2={o.x} y2="94" className="wf-branch" pathLength="1" />
              <g className="wf-chip">
                <rect x={o.x - 60} y="66" width="120" height="28" rx="14" className="wf-chip-box" />
                <text x={o.x - 10} y="84.5" textAnchor="middle" className="wf-chip-text">
                  {o.label}
                </text>
                <circle cx={o.x + 45} cy="80" r="7.5" className="wf-q" />
                <text x={o.x + 45} y="83.6" textAnchor="middle" className="wf-q-text">
                  ?
                </text>
              </g>
            </g>
          ))}
          <polygon points="340,148 362,170 340,192 318,170" className="wf-diamond" />
          <text x="340" y="174" textAnchor="middle" className="wf-diamond-text">
            ?
          </text>
          <text x="340" y="212" textAnchor="middle" className="wf-note">
            Approval
          </text>
          <path d="M362 170 H432 V226" className="wf-path wf-path-stall" />
          <circle cx="432" cy="226" r="3" className="wf-open" />
          <g className="wf-stall">
            <circle cx="452" cy="187" r="6" className="wf-clock" />
            <path d="M452 183.5 V187 H455" className="wf-clock-hand" />
            <text x="463" y="191" className="wf-note wf-note-alert">
              Owner unclear
            </text>
          </g>
        </g>

        {/* state 03 — data without decisions */}
        <g className="wf-ov wf-ov3">
          {DATA.map((label, k) => {
            const c = cx(k)
            return (
              <g key={label} className="wf-cluster">
                {Array.from({ length: 12 }, (_, n) => (
                  <rect
                    key={n}
                    x={c - 26 + (n % 4) * 14}
                    y={350 + Math.floor(n / 4) * 14}
                    width="10"
                    height="10"
                    rx="1.5"
                    className="wf-cell"
                  />
                ))}
                <line x1={c} y1="392" x2={c} y2="416" className="wf-tick" />
                <text x={c} y="444" textAnchor="middle" className="wf-note">
                  {label}
                </text>
              </g>
            )
          })}
          <g className="wf-bus">
            <line x1={cx(0)} y1="420" x2="566" y2="420" className="wf-bus-line" />
            <circle cx="566" cy="420" r="3" className="wf-open" />
          </g>
          <g className="wf-nopath">
            <line x1="584" y1="428" x2="590" y2="412" className="wf-brk-line" />
            <line x1="592" y1="428" x2="598" y2="412" className="wf-brk-line" />
            <line x1={cx(3)} y1={PANEL.y + PANEL.h} x2={cx(3)} y2="404" className="wf-path wf-path-stall" />
            <circle cx={cx(3)} cy="404" r="3" className="wf-open" />
            <text x={cx(3) + 64} y="444" textAnchor="end" className="wf-note wf-note-alert">
              No path to decision
            </text>
          </g>
        </g>

        {/* state 04 — regulatory complexity */}
        <g className="wf-ov wf-ov4">
          <text x="432" y="74" textAnchor="middle" className="wf-note">
            Reporting · Conduct · Data protection
          </text>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M432 136 C432 182 ${cx(i)} 184 ${cx(i)} 226`}
              className={`wf-link wf-link-${i}`}
              pathLength="1"
            />
          ))}
          <g className="wf-gate">
            <rect x="340" y="96" width="184" height="40" rx="20" className="wf-gate-box" />
            <text x="432" y="120.5" textAnchor="middle" className="wf-gate-text">
              Regulatory checkpoint
            </text>
          </g>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={cx(i)} cy="226" r="4" className={`wf-ldot wf-ldot-${i}`} />
          ))}
        </g>

        {/* the case moving through the workflow */}
        <g className="wf-token">
          <circle r="14" className="wf-token-halo" />
          <circle r="6" className="wf-token-core" />
        </g>
      </g>

      {/* ---------- state caption ---------- */}
      <g className="wf-caption">
        <line x1="0" y1="470" x2="680" y2="470" className="wf-hair" />
        {CAPTIONS.map((c, k) => (
          <g key={k} className={`wf-cap wf-cap-${k}`}>
            <text x="0" y="501" className="wf-cap-num">
              {k < 4 ? String(k + 1).padStart(2, '0') : '✓'}
            </text>
            <text x="30" y="501" className="wf-cap-text">
              {c}
            </text>
          </g>
        ))}
        <text x="0" y="546" className="wf-foot">
          Illustrative workflow — a conceptual demonstration, not client data.
        </text>
      </g>
    </svg>
  )
}
