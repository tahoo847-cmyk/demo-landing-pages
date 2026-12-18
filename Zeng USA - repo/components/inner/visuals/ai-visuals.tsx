"use client";

/* Illustrative diagrams for AI and process pages. viewBox 800 × 540. */

const INK = "#0e1013";
const SIG = "#ff5a1f";
const SOFT = "#ffb894";
const OK = "#1f9d55";
const BLUE = "#3f6fd1";

function Svg({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 800 540" role="img" aria-label={label} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
      {children}
      <style>{`@keyframes zi-pop{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}`}</style>
    </svg>
  );
}
const pop = (i: number): React.CSSProperties => ({ animation: `zi-pop .5s ${i * 0.06}s both` });

/* ---------------- RAG: chunk → tokens → embed → retrieve → answer ---------------- */
const CHUNKS = [
  "Deliveries are accepted at Dock 1 from 7 am to 11 am.",
  "Everyone entering the data hall needs a badge and ESD-safe shoes.",
  "Note any carton damage on the receipt before signing.",
];
const TOKENS = ["Every", "one", " entering", " the", " data", " hall", " needs", " a", " badge", " and", " ESD", "-safe", " shoes", "."];
const VEC = [
  [0.2, 0.8, 0.3, 0.6, 0.1, 0.7, 0.4, 0.2],
  [0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.9, 0.5],
  [0.3, 0.6, 0.2, 0.9, 0.2, 0.5, 0.3, 0.8],
];
export function RagVisual({ step }: { step: number }) {
  return (
    <Svg label={`Retrieval-augmented generation, step ${step + 1}`}>
      <text x={40} y={48} fontSize={11} fill={INK} fillOpacity={0.5} className="font-mono">
        SOURCE · SITE HANDBOOK, SECTION 2 (EXAMPLE)
      </text>
      {step === 0 &&
        CHUNKS.map((c, i) => (
          <g key={c} style={pop(i)} transform={`translate(40 ${80 + i * 120})`}>
            <rect width={720} height={96} rx={12} fill="#fff" stroke={i === 1 ? SIG : INK} strokeOpacity={i === 1 ? 1 : 0.12} strokeWidth={i === 1 ? 2 : 1} />
            <text x={20} y={30} fontSize={11} fill={SIG} className="font-mono">PART {i + 1}</text>
            <text x={20} y={62} fontSize={18} fill={INK}>{c}</text>
          </g>
        ))}
      {step === 1 && (
        <g>
          <text x={40} y={100} fontSize={14} fill={INK} fillOpacity={0.6}>Part 2, split into tokens a model can read:</text>
          {(() => {
            let x = 40;
            let y = 140;
            return TOKENS.map((t, i) => {
              const w = t.length * 11 + 22;
              if (x + w > 760) {
                x = 40;
                y += 62;
              }
              const el = (
                <g key={i} style={pop(i)} transform={`translate(${x} ${y})`}>
                  <rect width={w} height={44} rx={8} fill={i % 2 ? "#fff" : SOFT} stroke={INK} strokeOpacity={0.12} />
                  <text x={w / 2} y={28} textAnchor="middle" fontSize={16} fill={INK} className="font-mono">
                    {t.replace(" ", "·")}
                  </text>
                </g>
              );
              x += w + 8;
              return el;
            });
          })()}
          <text x={40} y={420} fontSize={12} fill={INK} fillOpacity={0.5} className="font-mono">· marks a leading space</text>
        </g>
      )}
      {step === 2 && (
        <g>
          <text x={40} y={100} fontSize={14} fill={INK} fillOpacity={0.6}>Each part becomes a row of numbers. Similar meaning, similar shape:</text>
          {["Deliveries", "Hall entry", "Damage"].map((n, r) => (
            <g key={n} transform={`translate(40 ${140 + r * 110})`} style={pop(r)}>
              <text y={20} fontSize={15} fontWeight={500} fill={INK}>{n}</text>
              {VEC[r].map((v, k) => (
                <rect key={k} x={170 + k * 68} y={60 - v * 60} width={50} height={v * 60} rx={4} fill={r === 1 ? SIG : BLUE} fillOpacity={0.35 + v * 0.6} />
              ))}
            </g>
          ))}
        </g>
      )}
      {step === 3 && (
        <g>
          <g transform="translate(40 80)">
            <rect width={720} height={64} rx={32} fill={INK} />
            <text x={30} y={40} fontSize={17} fill="#fff">“What do I need to get into the data hall?”</text>
          </g>
          {["Hall entry: badge and ESD-safe shoes", "Deliveries: Dock 1, 7 to 11 am", "Damage: note it before signing"].map((c, i) => (
            <g key={c} transform={`translate(40 ${190 + i * 90})`} style={pop(i)}>
              <rect width={720} height={70} rx={12} fill="#fff" stroke={i === 0 ? SIG : INK} strokeOpacity={i === 0 ? 1 : 0.12} strokeWidth={i === 0 ? 2 : 1} />
              <text x={22} y={42} fontSize={16} fill={INK} fillOpacity={i === 0 ? 1 : 0.45}>{c}</text>
              <rect x={560} y={22} width={140} height={26} rx={13} fill={i === 0 ? SIG : "#eceae6"} />
              <text x={630} y={40} textAnchor="middle" fontSize={11} fill={i === 0 ? "#fff" : INK} className="font-mono">
                {i === 0 ? "BEST MATCH 0.91" : `SCORE 0.${32 - i * 9}`}
              </text>
            </g>
          ))}
        </g>
      )}
      {step === 4 && (
        <g>
          <g transform="translate(300 80)" style={pop(0)}>
            <rect width={460} height={60} rx={30} fill={INK} />
            <text x={26} y={37} fontSize={16} fill="#fff">What do I need to get into the data hall?</text>
          </g>
          <g transform="translate(40 180)" style={pop(2)}>
            <rect width={520} height={170} rx={20} fill="#fff" stroke={INK} strokeOpacity={0.12} />
            <text x={26} y={52} fontSize={20} fill={INK}>A site badge and ESD-safe shoes.</text>
            <rect x={26} y={92} width={260} height={30} rx={15} fill={SOFT} />
            <text x={42} y={112} fontSize={12} fill={INK} className="font-mono">SOURCE · HANDBOOK §2</text>
            <text x={26} y={150} fontSize={13} fill={INK} fillOpacity={0.55}>If the handbook has no answer, the bot says so.</text>
          </g>
        </g>
      )}
    </Svg>
  );
}

/* ---------------- AI agents: five steps, a person in the middle ---------------- */
export function AgentVisual({ step }: { step: number }) {
  const nodes = [
    { x: 100, y: 270, t: "Request", s: "Ticket, email or form" },
    { x: 250, y: 150, t: "Facts", s: "Approved sources" },
    { x: 400, y: 270, t: "Plan", s: "Allowed tools only" },
    { x: 550, y: 150, t: "Approval", s: "A person signs off" },
    { x: 700, y: 270, t: "Act + log", s: "Every step recorded" },
  ];
  return (
    <Svg label={`AI agent workflow, step ${step + 1}: ${nodes[step].t}`}>
      {nodes.slice(0, -1).map((n, i) => {
        const m = nodes[i + 1];
        const live = i < step;
        return (
          <g key={n.t}>
            <line x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={INK} strokeOpacity={0.12} strokeWidth={10} strokeLinecap="round" />
            <line x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={live ? SIG : INK} strokeOpacity={live ? 1 : 0.2} strokeWidth={2} className={live ? "zi-flow" : ""} />
          </g>
        );
      })}
      {nodes.map((n, i) => {
        const gate = i === 3;
        const on = i === step;
        const done = i < step;
        return (
          <g key={n.t} transform={`translate(${n.x} ${n.y})`}>
            {gate ? (
              <rect x={-44} y={-44} width={88} height={88} rx={14} transform="rotate(45)" fill={on || done ? OK : "#fff"} stroke={OK} strokeWidth={2} style={{ transition: "all .5s" }} />
            ) : (
              <circle r={on ? 44 : 38} fill={on ? SIG : done ? INK : "#fff"} stroke={INK} strokeOpacity={0.2} style={{ transition: "all .5s" }} />
            )}
            {on && !gate && <circle r={58} fill="none" stroke={SIG} strokeOpacity={0.4} className="zi-pulse" />}
            <text y={5} textAnchor="middle" fontSize={13} fontWeight={600} fill={on || done || (gate && done) ? "#fff" : INK}>
              {n.t}
            </text>
            <text y={i % 2 ? -66 : 74} textAnchor="middle" fontSize={12.5} fill={INK} fillOpacity={0.6}>
              {n.s}
            </text>
          </g>
        );
      })}
      <g transform="translate(40 420)">
        <rect width={720} height={84} rx={14} fill="#fff" stroke={INK} strokeOpacity={0.1} />
        <text x={22} y={30} fontSize={11} fill={SIG} className="font-mono">AGENT LOG · EXAMPLE</text>
        <text x={22} y={58} fontSize={14.5} fill={INK}>
          {[
            "Received: invoice #INV-1042 does not match purchase order",
            "Found: PO-7731 and the receiving record in the approved systems",
            "Plan: flag the price difference, draft a note to the vendor",
            "Waiting: finance lead reviews the draft before anything is sent",
            "Done: note sent, ticket updated, all steps saved to the log",
          ][step]}
        </text>
      </g>
    </Svg>
  );
}

/* ---------------- MVP: scope → prototype → build → launch ---------------- */
export function MvpVisual({ step }: { step: number }) {
  const sketch = step === 0;
  const wire = step === 1;
  return (
    <Svg label={`MVP stage ${step + 1}`}>
      {/* device */}
      <g transform="translate(250 40)">
        <rect width={300} height={460} rx={34} fill={step >= 2 ? INK : "#fff"} stroke={INK} strokeOpacity={0.25} strokeDasharray={sketch ? "8 6" : undefined} />
        <rect x={16} y={24} width={268} height={412} rx={20} fill={step >= 2 ? "#fff" : "transparent"} />
        {sketch && (
          <g style={pop(0)}>
            <text x={40} y={110} fontSize={18} fill={INK}>One user.</text>
            <text x={40} y={146} fontSize={18} fill={INK}>One problem.</text>
            <text x={40} y={182} fontSize={18} fill={SIG}>One goal.</text>
            <path d="M40 230 q40 -20 80 0 t80 0 t60 0" stroke={INK} strokeOpacity={0.3} fill="none" strokeWidth={2} />
            <path d="M40 270 q40 -20 80 0 t80 0" stroke={INK} strokeOpacity={0.3} fill="none" strokeWidth={2} />
          </g>
        )}
        {!sketch && (
          <g style={pop(0)}>
            <rect x={36} y={50} width={160} height={14} rx={7} fill={wire ? "#d9d9d6" : INK} />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(36 ${96 + i * 92})`} style={pop(i + 1)}>
                <rect width={228} height={76} rx={12} fill={wire ? "transparent" : i === 0 ? SOFT : "#f1f1ef"} stroke={INK} strokeOpacity={wire ? 0.3 : 0} strokeDasharray={wire ? "5 4" : undefined} />
                <rect x={16} y={18} width={110} height={10} rx={5} fill={wire ? "#d9d9d6" : INK} fillOpacity={wire ? 1 : 0.8} />
                <rect x={16} y={42} width={170} height={8} rx={4} fill={wire ? "#e6e6e3" : INK} fillOpacity={wire ? 1 : 0.25} />
              </g>
            ))}
            <rect x={36} y={378} width={228} height={40} rx={20} fill={wire ? "#d9d9d6" : SIG} />
          </g>
        )}
      </g>
      {/* launch: usage */}
      {step === 3 && (
        <g transform="translate(590 120)" style={pop(2)}>
          <rect width={180} height={200} rx={16} fill="#fff" stroke={INK} strokeOpacity={0.1} />
          <text x={18} y={30} fontSize={11} fill={INK} fillOpacity={0.5} className="font-mono">USAGE · PILOT</text>
          {[30, 48, 40, 66, 74, 92].map((h, i) => (
            <rect key={i} x={20 + i * 25} y={170 - h} width={16} height={h} rx={3} fill={i === 5 ? SIG : INK} fillOpacity={i === 5 ? 1 : 0.75} />
          ))}
        </g>
      )}
      {step === 3 && (
        <g transform="translate(30 150)" style={pop(3)}>
          <rect width={190} height={120} rx={16} fill="#fff" stroke={INK} strokeOpacity={0.1} />
          <text x={18} y={32} fontSize={11} fill={INK} fillOpacity={0.5} className="font-mono">FEEDBACK</text>
          <text x={18} y={64} fontSize={14} fill={INK}>“Faster than the</text>
          <text x={18} y={86} fontSize={14} fill={INK}>spreadsheet.”</text>
          <text x={18} y={108} fontSize={10.5} fill={INK} fillOpacity={0.45}>Example</text>
        </g>
      )}
      <g transform="translate(40 40)">
        <rect width={150} height={26} rx={13} fill={SIG} />
        <text x={75} y={18} textAnchor="middle" fontSize={11} fill="#fff" className="font-mono">
          {["SCOPE", "PROTOTYPE", "BUILD", "LAUNCH"][step]}
        </text>
      </g>
    </Svg>
  );
}

/* ---------------- How we work: seven steps, two gates ---------------- */
export function GatesVisual({ step }: { step: number }) {
  const steps = ["Discover", "Assess", "Design", "Mobilize", "Deploy", "Validate", "Hand over"];
  const x = (i: number) => 70 + i * 110;
  const gates = [
    { at: 3.5, t: "Before we start", items: ["Access", "Materials", "Rack capacity", "Power", "Cooling", "Network handoff"] },
    { at: 5.5, t: "Before we leave", items: ["Test results", "Asset data", "Rack elevation", "Punch list closed", "Photos", "Customer sign-off"] },
  ];
  const activeGate = step === 4 ? 0 : step === 6 ? 1 : step === 3 ? 0 : step === 5 ? 1 : -1;
  return (
    <Svg label={`Delivery step ${step + 1}: ${steps[step]}`}>
      <line x1={x(0)} y1={150} x2={x(6)} y2={150} stroke={INK} strokeOpacity={0.15} strokeWidth={3} />
      <line x1={x(0)} y1={150} x2={x(step)} y2={150} stroke={SIG} strokeWidth={3} style={{ transition: "all .7s" }} />
      {gates.map((g, gi) => (
        <g key={g.t} transform={`translate(${70 + g.at * 110} 150)`}>
          <rect x={-14} y={-14} width={28} height={28} transform="rotate(45)" fill={activeGate === gi ? OK : "#fff"} stroke={OK} strokeWidth={2} />
          <text y={-34} textAnchor="middle" fontSize={11} fill={OK} className="font-mono">GATE {gi + 1}</text>
        </g>
      ))}
      {steps.map((s, i) => (
        <g key={s} transform={`translate(${x(i)} 150)`}>
          <circle r={i === step ? 16 : 11} fill={i <= step ? SIG : "#fff"} stroke={i <= step ? SIG : INK} strokeOpacity={i <= step ? 1 : 0.3} strokeWidth={2} style={{ transition: "all .5s" }} />
          <text y={48} textAnchor="middle" fontSize={13} fontWeight={500} fill={INK} fillOpacity={i <= step ? 1 : 0.45}>
            {s}
          </text>
        </g>
      ))}
      {gates.map((g, gi) => (
        <g key={g.t} transform={`translate(${gi ? 420 : 40} 250)`} style={{ opacity: activeGate === gi ? 1 : 0.35, transition: "opacity .5s" }}>
          <rect width={340} height={250} rx={16} fill="#fff" stroke={activeGate === gi ? OK : INK} strokeOpacity={activeGate === gi ? 1 : 0.1} strokeWidth={activeGate === gi ? 2 : 1} />
          <text x={22} y={36} fontSize={11} fill={OK} className="font-mono">GATE {gi + 1}</text>
          <text x={22} y={62} fontSize={17} fontWeight={600} fill={INK}>{g.t}</text>
          {g.items.map((it, k) => (
            <g key={it} transform={`translate(${22 + (k % 2) * 160} ${92 + Math.floor(k / 2) * 46})`}>
              <rect width={18} height={18} rx={5} fill={activeGate === gi ? OK : "#e8e8e5"} />
              <path d="M5 9.5l3 3 5.5-6" stroke="#fff" strokeWidth={2} fill="none" />
              <text x={28} y={14} fontSize={13} fill={INK}>{it}</text>
            </g>
          ))}
        </g>
      ))}
    </Svg>
  );
}
