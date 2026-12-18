"use client";

/* Illustrative SVG diagrams for the Data Center service pages. viewBox 800 × 540. */

const INK = "#0e1013";
const CARD = "#f6f6f4";
const STEEL = "#9aa4af";
const SIG = "#ff5a1f";
const COPPER = "#3f6fd1";
const FIBER = "#e3a514";
const OK = "#1f9d55";

const T = "transition-all duration-700 ease-out-expo";
// Uses the CSS `translate` property, which composes with an SVG transform attribute instead of replacing it.
const show = (on: boolean, dy = -10): React.CSSProperties => ({
  opacity: on ? 1 : 0,
  translate: on ? "0 0" : `0 ${dy}px`,
  transition: "opacity .6s ease, translate .8s cubic-bezier(.16,1,.3,1)",
});

function Svg({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 800 540" role="img" aria-label={label} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

function Tag({ x, y, text, tone = "ink" }: { x: number; y: number; text: string; tone?: "ink" | "signal" | "ok" }) {
  const w = text.length * 7.2 + 18;
  const bg = tone === "signal" ? SIG : tone === "ok" ? OK : INK;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={22} rx={11} fill={bg} />
      <text x={w / 2} y={15} textAnchor="middle" fontSize={11} fill="#fff" className="font-mono">
        {text}
      </text>
    </g>
  );
}

/* ---------------- Data center deployment: empty hall → live row ---------------- */
export function HallVisual({ step }: { step: number }) {
  const racks = Array.from({ length: 6 }, (_, i) => 105 + i * 102);
  const titles = ["Rack row set and grounded", "Servers and switches mounted", "A/B power connected", "Copper on the ladder tray", "Fiber in its own raceway", "Labels and test records"];
  return (
    <Svg label={`Data hall build-out, layer ${step + 1}: ${titles[step]}`}>
      {/* floor */}
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={40 + i * 60} y1={440} x2={20 + i * 64} y2={520} stroke={INK} strokeOpacity={0.08} />
      ))}
      <line x1={40} y1={440} x2={760} y2={440} stroke={INK} strokeOpacity={0.3} />
      <line x1={20} y1={520} x2={780} y2={520} stroke={INK} strokeOpacity={0.1} />

      {/* fiber raceway */}
      <g style={show(step >= 4)}>
        <rect x={80} y={70} width={640} height={12} rx={3} fill={FIBER} />
        {racks.map((x) => (
          <path key={x} d={`M${x + 52} 82 V146`} stroke={FIBER} strokeWidth={3} fill="none" />
        ))}
        <text x={724} y={66} textAnchor="end" fontSize={11} fill={INK} fillOpacity={0.6} className="font-mono">FIBER RACEWAY</text>
      </g>
      {/* ladder tray + copper */}
      <g style={show(step >= 3)}>
        <rect x={80} y={100} width={640} height={14} fill="none" stroke={INK} strokeOpacity={0.5} />
        {Array.from({ length: 33 }, (_, i) => (
          <line key={i} x1={84 + i * 19.6} y1={100} x2={84 + i * 19.6} y2={114} stroke={INK} strokeOpacity={0.35} />
        ))}
        {racks.map((x) => (
          <path key={x} d={`M${x + 28} 114 V146`} stroke={COPPER} strokeWidth={3} fill="none" />
        ))}
        <text x={76} y={96} fontSize={11} fill={INK} fillOpacity={0.6} className="font-mono">LADDER TRAY · CAT6A</text>
      </g>

      {racks.map((x, i) => (
        <g key={x}>
          <rect x={x} y={146} width={84} height={290} rx={3} fill={CARD} stroke={INK} strokeWidth={step === 0 ? 2 : 1.4} />
          {/* devices */}
          <g style={show(step >= 1, 8)}>
            {Array.from({ length: 11 }, (_, j) => (
              <rect key={j} x={x + 10} y={160 + j * 24} width={64} height={16} rx={2} fill={j === 0 ? SIG : j % 3 === 2 ? STEEL : INK} fillOpacity={j === 0 ? 0.9 : 0.85} />
            ))}
          </g>
          {/* A/B power */}
          <g style={show(step >= 2)}>
            <line x1={x + 5} y1={152} x2={x + 5} y2={430} stroke={SIG} strokeWidth={2.5} />
            <line x1={x + 79} y1={152} x2={x + 79} y2={430} stroke={STEEL} strokeWidth={2.5} />
          </g>
          {/* LEDs + labels */}
          <g style={show(step >= 5)}>
            {Array.from({ length: 11 }, (_, j) => (
              <circle key={j} cx={x + 66} cy={168 + j * 24} r={2.6} fill={OK} className="zi-blink" style={{ animationDelay: `${(i * 11 + j) * 0.07}s` }} />
            ))}
            <rect x={x + 18} y={128} width={48} height={14} rx={2} fill={INK} />
            <text x={x + 42} y={139} textAnchor="middle" fontSize={9.5} fill="#fff" className="font-mono">
              R{String(i + 1).padStart(2, "0")}
            </text>
          </g>
        </g>
      ))}
      {/* ground bar */}
      <line x1={100} y1={446} x2={720} y2={446} stroke={OK} strokeWidth={3} style={show(step >= 0)} />

      <g>
        <Tag x={40} y={18} text={`LAYER ${String(step + 1).padStart(2, "0")}`} tone="signal" />
        <text x={150} y={34} fontSize={15} fill={INK} fontWeight={500}>
          {titles[step]}
        </text>
      </g>
      <g style={show(step >= 2)} className={T}>
        <circle cx={606} cy={500} r={5} fill={SIG} />
        <text x={616} y={504} fontSize={11} fill={INK} className="font-mono">A FEED</text>
        <circle cx={686} cy={500} r={5} fill={STEEL} />
        <text x={696} y={504} fontSize={11} fill={INK} className="font-mono">B FEED</text>
      </g>
    </Svg>
  );
}

/* ---------------- Rack & stack: six steps on one rack ---------------- */
export function RackVisual({ step }: { step: number }) {
  const devices = [
    { u: 2, h: 1, c: SIG, n: "Top-of-rack switch" },
    { u: 4, h: 1, c: INK, n: "Management switch" },
    { u: 7, h: 2, c: INK, n: "Server 01" },
    { u: 10, h: 2, c: INK, n: "Server 02" },
    { u: 13, h: 2, c: INK, n: "Server 03" },
    { u: 16, h: 2, c: INK, n: "Server 04" },
    { u: 20, h: 4, c: STEEL, n: "Storage" },
    { u: 26, h: 2, c: INK, n: "Server 05" },
    { u: 29, h: 2, c: INK, n: "Server 06" },
  ];
  const top = 70;
  const U = 9.4;
  const checks = [
    ["Parts list", "Access window", "U positions", "Power map", "Port map"],
    ["Shipment inspected", "Serials recorded", "Asset tags applied"],
    ["Rails and shelves fitted", "Lifted with a server lift", "Torqued to maker spec"],
    ["A feed to PDU A", "B feed to PDU B", "Copper and fiber patched", "Management port live"],
    ["Power-on clean", "Links up", "Hardware health OK", "Labels checked"],
    ["Rack elevation", "Asset register", "Front and rear photos", "Sign-off sheet"],
  ][step];
  return (
    <Svg label={`Rack and stack, step ${step + 1}`}>
      {/* checklist */}
      <g>
        <Tag x={40} y={40} text={["PRE-CHECK", "RECEIVE", "MOUNT", "CONNECT", "VALIDATE", "HAND OVER"][step]} tone="signal" />
        {checks.map((c, i) => (
          <g key={`${step}-${c}`} transform={`translate(40 ${92 + i * 38})`} style={{ animation: `zi-in .5s ${i * 0.08}s both` }}>
            <rect width={22} height={22} rx={6} fill={step >= 4 ? OK : INK} />
            <path d="M6 11.5l3.5 3.5L16.5 8" stroke="#fff" strokeWidth={2} fill="none" />
            <text x={34} y={16} fontSize={14} fill={INK}>
              {c}
            </text>
          </g>
        ))}
      </g>
      {/* rack */}
      <g transform="translate(330 0)">
        <rect x={0} y={top - 12} width={190} height={42 * U + 24} rx={6} fill={CARD} stroke={INK} strokeWidth={1.6} strokeDasharray={step === 0 ? "6 5" : undefined} />
        {Array.from({ length: 8 }, (_, i) => (
          <text key={i} x={-8} y={top + i * 6 * U + 4} textAnchor="end" fontSize={9} fill={INK} fillOpacity={0.45} className="font-mono">
            U{String(42 - i * 6).padStart(2, "0")}
          </text>
        ))}
        {/* PDUs */}
        <rect x={6} y={top} width={6} height={42 * U} fill={SIG} fillOpacity={step >= 3 ? 0.9 : 0.25} />
        <rect x={178} y={top} width={6} height={42 * U} fill={STEEL} fillOpacity={step >= 3 ? 0.9 : 0.25} />
        {devices.map((d, i) => (
          <g key={d.n} style={show(step >= 2, -14)} >
            <rect x={22} y={top + d.u * U} width={146} height={d.h * U - 2} rx={2} fill={d.c} style={{ transitionDelay: `${i * 40}ms` }} />
            <circle cx={158} cy={top + d.u * U + (d.h * U) / 2 - 1} r={2.4} fill={step >= 4 ? OK : "#ffffff"} fillOpacity={step >= 4 ? 1 : 0.35} className={step >= 4 ? "zi-blink" : ""} />
            {step >= 5 && (
              <rect x={30} y={top + d.u * U + 2} width={30} height={Math.max(5, d.h * U - 6)} rx={1} fill="#fff" fillOpacity={0.9} />
            )}
          </g>
        ))}
        {/* cables */}
        <g style={show(step >= 3, 0)}>
          {devices.map((d) => (
            <g key={d.n}>
              <path d={`M168 ${top + d.u * U + 3} C 205 ${top + d.u * U + 3}, 205 ${top + 20}, 230 ${top + 10}`} stroke={COPPER} strokeWidth={1.4} fill="none" />
              <path d={`M12 ${top + d.u * U + 4} H22`} stroke={SIG} strokeWidth={2} />
            </g>
          ))}
        </g>
      </g>
      {/* received boxes */}
      <g style={show(step === 1, 16)}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${590 + (i % 2) * 70} ${300 - i * 62})`}>
            <rect width={110} height={56} rx={4} fill="#d9b98a" stroke={INK} strokeOpacity={0.3} />
            <rect x={10} y={10} width={58} height={16} rx={2} fill="#fff" />
            <text x={14} y={22} fontSize={9} fill={INK} className="font-mono">SN · TAGGED</text>
          </g>
        ))}
      </g>
      {/* handover sheet */}
      <g style={show(step === 5, 16)} transform="translate(590 150)">
        <rect width={170} height={220} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.15} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={18} y={30 + i * 22} width={i % 2 ? 100 : 134} height={8} rx={4} fill={INK} fillOpacity={0.12} />
        ))}
        <circle cx={85} cy={186} r={18} fill={OK} />
        <path d="M76 186l6 6 12-12" stroke="#fff" strokeWidth={3} fill="none" />
      </g>
      <style>{`@keyframes zi-in{from{opacity:0;translate:-8px 0}to{opacity:1;translate:0 0}}`}</style>
    </Svg>
  );
}

/* ---------------- Logistics: dock to rack position ---------------- */
export function RouteVisual({ step }: { step: number }) {
  const nodes = [
    { x: 110, y: 380, t: "Receive", note: "Delivery matched to the order" },
    { x: 230, y: 250, t: "Inspect", note: "Tilt, shock and carton checks" },
    { x: 360, y: 340, t: "Tag", note: "Serial scanned, asset tag on" },
    { x: 480, y: 210, t: "Stage", note: "Sorted by hall, row, rack" },
    { x: 600, y: 320, t: "Move", note: "Lifted and rolled into place" },
    { x: 700, y: 190, t: "Clear", note: "Crates and packaging removed" },
  ];
  const d = nodes.map((n, i) => `${i ? "L" : "M"}${n.x} ${n.y}`).join(" ");
  const cur = nodes[step];
  return (
    <Svg label={`Material flow from dock to rack, stop ${step + 1}: ${cur.t}`}>
      {/* dock */}
      <g>
        <rect x={30} y={330} width={50} height={110} fill={INK} />
        {Array.from({ length: 6 }, (_, i) => (
          <line key={i} x1={30} y1={344 + i * 16} x2={80} y2={344 + i * 16} stroke="#fff" strokeOpacity={0.25} />
        ))}
        <text x={55} y={462} textAnchor="middle" fontSize={11} fill={INK} className="font-mono">DOCK</text>
      </g>
      {/* rack */}
      <g>
        <rect x={730} y={90} width={44} height={110} rx={3} fill={CARD} stroke={INK} strokeWidth={1.5} />
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x={736} y={98 + i * 14} width={32} height={9} fill={i <= step ? INK : STEEL} fillOpacity={i <= step ? 0.85 : 0.3} />
        ))}
        <text x={752} y={220} textAnchor="middle" fontSize={11} fill={INK} className="font-mono">RACK</text>
      </g>
      <path d={d} stroke={INK} strokeOpacity={0.15} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} stroke={SIG} strokeWidth={2} fill="none" className="zi-flow" />
      {nodes.map((n, i) => (
        <g key={n.t}>
          <circle cx={n.x} cy={n.y} r={i === step ? 13 : 9} fill={i <= step ? SIG : "#fff"} stroke={i <= step ? SIG : INK} strokeOpacity={i <= step ? 1 : 0.3} strokeWidth={2} style={{ transition: "all .5s" }} />
          <text x={n.x} y={n.y + (i % 2 ? -26 : 36)} textAnchor="middle" fontSize={13} fontWeight={500} fill={INK} fillOpacity={i <= step ? 1 : 0.45}>
            {`${i + 1}. ${n.t}`}
          </text>
        </g>
      ))}
      {/* crate */}
      <g style={{ transform: `translate(${cur.x - 26}px, ${cur.y - 80}px)`, transition: "transform .9s cubic-bezier(.16,1,.3,1)" }}>
        <rect width={52} height={40} rx={4} fill="#d9b98a" stroke={INK} strokeOpacity={0.35} />
        <line x1={0} y1={14} x2={52} y2={14} stroke={INK} strokeOpacity={0.25} />
        <rect x={8} y={20} width={22} height={10} rx={1.5} fill={step >= 2 ? INK : "#fff"} />
      </g>
      <g>
        <Tag x={40} y={30} text={`STOP ${step + 1} OF 6`} tone="signal" />
        <text x={160} y={46} fontSize={15} fontWeight={500} fill={INK}>
          {cur.note}
        </text>
      </g>
    </Svg>
  );
}

/* ---------------- Remote hands: how a ticket runs ---------------- */
export function TicketVisual({ step }: { step: number }) {
  const states = ["Request", "Confirm", "Work", "Verify", "Close"];
  const rows: [string, string][] = [
    ["Task", "Reseat optic and check link"],
    ["Location", "Hall 2 · Row C · Rack 14 · Port 12"],
    ["Window", "02:00 to 04:00, customer time"],
    ["Access", step >= 1 ? "Confirmed · escort not required" : "Pending"],
    ["Parts", step >= 1 ? "Spare optic staged" : "Pending"],
    ["Procedure", step >= 2 ? "Customer steps 1 to 6 followed" : "Not started"],
  ];
  return (
    <Svg label={`Remote hands ticket, stage ${states[step]}`}>
      {/* status rail */}
      <line x1={90} y1={60} x2={710} y2={60} stroke={INK} strokeOpacity={0.15} strokeWidth={2} />
      <line x1={90} y1={60} x2={90 + (620 / 4) * step} y2={60} stroke={SIG} strokeWidth={2} style={{ transition: "all .7s" }} />
      {states.map((s, i) => (
        <g key={s} transform={`translate(${90 + (620 / 4) * i} 60)`}>
          <circle r={11} fill={i <= step ? SIG : "#fff"} stroke={i <= step ? SIG : INK} strokeOpacity={i <= step ? 1 : 0.25} strokeWidth={2} />
          {i < step && <path d="M-5 0l3.5 3.5L5-4" stroke="#fff" strokeWidth={2} fill="none" />}
          <text y={34} textAnchor="middle" fontSize={12.5} fontWeight={500} fill={INK} fillOpacity={i <= step ? 1 : 0.45}>
            {s}
          </text>
        </g>
      ))}
      {/* ticket card */}
      <g transform="translate(90 130)">
        <rect width={400} height={330} rx={14} fill="#fff" stroke={INK} strokeOpacity={0.12} />
        <text x={24} y={38} fontSize={12} fill={INK} fillOpacity={0.5} className="font-mono">TICKET · ILLUSTRATIVE</text>
        <rect x={286} y={20} width={92} height={24} rx={12} fill={step === 4 ? OK : SIG} />
        <text x={332} y={37} textAnchor="middle" fontSize={11} fill="#fff" className="font-mono">
          {step === 4 ? "CLOSED" : "OPEN"}
        </text>
        {rows.map(([k, v], i) => (
          <g key={k} transform={`translate(24 ${78 + i * 40})`}>
            <text fontSize={11} fill={INK} fillOpacity={0.45} className="font-mono">{k.toUpperCase()}</text>
            <text y={18} fontSize={14} fill={INK} fillOpacity={v === "Pending" || v === "Not started" ? 0.35 : 1}>
              {v}
            </text>
          </g>
        ))}
      </g>
      {/* photos */}
      <g style={show(step >= 3, 12)} transform="translate(520 130)">
        {["BEFORE", "AFTER"].map((l, i) => (
          <g key={l} transform={`translate(0 ${i * 168})`}>
            <rect width={190} height={150} rx={12} fill={i ? "#dfe9df" : "#ece3dc"} stroke={INK} strokeOpacity={0.1} />
            <rect x={20} y={40} width={150} height={70} rx={4} fill={INK} fillOpacity={0.85} />
            {Array.from({ length: 6 }, (_, k) => (
              <circle key={k} cx={40 + k * 22} cy={75} r={4} fill={i ? OK : k === 3 ? SIG : OK} />
            ))}
            <text x={16} y={26} fontSize={11} fill={INK} className="font-mono">{l}</text>
          </g>
        ))}
      </g>
      <g style={show(step === 4, 12)}>
        <Tag x={520} y={480} text="NOTES · PHOTOS · RECORDS FILED" tone="ok" />
      </g>
    </Svg>
  );
}

/* ---------------- Migration: phases with rollback points ---------------- */
export function MigrationVisual({ step }: { step: number }) {
  const phases = ["Assess", "Plan", "Prepare", "Move", "Verify", "Stabilize"];
  const bars = [
    [0, 2],
    [1.5, 2.5],
    [3.5, 2],
    [5, 3],
    [6.5, 2.5],
    [8.5, 2.5],
  ];
  const x0 = 170;
  const W = 52;
  return (
    <Svg label={`Migration plan, phase ${step + 1}: ${phases[step]}`}>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <line x1={x0 + i * W} y1={70} x2={x0 + i * W} y2={440} stroke={INK} strokeOpacity={0.07} />
          <text x={x0 + i * W + 4} y={62} fontSize={10} fill={INK} fillOpacity={0.4} className="font-mono">
            W{i + 1}
          </text>
        </g>
      ))}
      {phases.map((p, i) => {
        const [s, l] = bars[i];
        const y = 90 + i * 56;
        return (
          <g key={p}>
            <text x={40} y={y + 22} fontSize={14} fontWeight={500} fill={INK} fillOpacity={i <= step ? 1 : 0.45}>
              {String(i + 1).padStart(2, "0")} {p}
            </text>
            <rect
              x={x0 + s * W}
              y={y + 6}
              width={l * W}
              height={26}
              rx={13}
              fill={i < step ? INK : i === step ? SIG : "transparent"}
              stroke={i > step ? INK : "none"}
              strokeOpacity={0.25}
              strokeDasharray={i > step ? "5 5" : undefined}
              style={{ transition: "all .6s" }}
            />
            {i === 3 &&
              [0, 1, 2].map((w) => (
                <text key={w} x={x0 + (s + w) * W + 26} y={y + 24} textAnchor="middle" fontSize={10} fill={i <= step ? "#fff" : INK} fillOpacity={i <= step ? 1 : 0.4} className="font-mono">
                  WAVE {w + 1}
                </text>
              ))}
            {/* rollback point */}
            <g transform={`translate(${x0 + (s + l) * W + 12} ${y + 19}) rotate(45)`}>
              <rect x={-5} y={-5} width={10} height={10} fill={i <= step ? OK : "#fff"} stroke={OK} strokeWidth={1.5} />
            </g>
          </g>
        );
      })}
      <line x1={x0 + (bars[step][0] + bars[step][1]) * W} y1={74} x2={x0 + (bars[step][0] + bars[step][1]) * W} y2={444} stroke={SIG} strokeWidth={1.5} strokeDasharray="4 4" style={{ transition: "all .7s" }} />
      <g transform="translate(40 480)">
        <rect x={-5} y={-5} width={10} height={10} fill={OK} transform="rotate(45)" />
        <text x={14} y={4} fontSize={12} fill={INK}>Rollback point agreed before the next phase starts</text>
      </g>
    </Svg>
  );
}

/* ---------------- GPU & server installation (uses existing renders) ---------------- */
const GPU_FRAMES = [
  { src: "/images/infrastructure/server-assembled.webp", log: ["receiving · serials matched", "rails and weight checked"] },
  { src: "/images/infrastructure/server-closing.webp", log: ["two-person lift · server lift", "mounted to elevation U12"] },
  { src: "/images/infrastructure/server-open.webp", log: ["optics inspected before mating", "A/B power cords connected"] },
  { src: "/images/infrastructure/server-exploded.webp", log: ["firmware updated", "BIOS and BMC settings applied"] },
  { src: "/images/infrastructure/server-assembled.webp", log: ["OS image deployed", "drivers and toolkits installed", "remote access verified"] },
  { src: "/images/infrastructure/server-hero.webp", log: ["burn-in running", "health logs captured", "ready for handover"] },
];
export function GpuVisual({ step }: { step: number }) {
  const f = GPU_FRAMES[step];
  return (
    <div className="absolute inset-0 bg-ink" role="img" aria-label={`GPU server installation, step ${step + 1}`}>
      {GPU_FRAMES.map((g, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={i}
          src={g.src}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-[6%] transition-opacity duration-700"
          style={{ opacity: i === step ? 1 : 0 }}
        />
      ))}
      <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-white/10 bg-black/55 p-4 font-mono text-[11.5px] leading-[1.7] text-white/80 backdrop-blur sm:right-auto sm:min-w-[300px]">
        {f.log.map((l, i) => (
          <p key={`${step}-${l}`} style={{ animation: `zi-type .45s ${i * 0.25}s both` }}>
            <span className="text-signal">›</span> {l}
            {i === f.log.length - 1 && step === 5 && <span className="ml-2 text-[#38d27a]">OK</span>}
          </p>
        ))}
      </div>
      <p className="label absolute left-4 top-4 rounded-full bg-white/10 px-2.5 py-1 text-[9.5px] text-white/70">Rendered illustration</p>
      <style>{`@keyframes zi-type{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

/* ---------------- Telecom: one site, three networks ---------------- */
export function TelecomVisual({ step }: { step: number }) {
  const on = (i: number) => ({ opacity: step === i ? 1 : 0.12, transition: "opacity .6s" });
  return (
    <Svg label={["Local area network", "Private 5G network", "Carrier telecom connection"][step]}>
      {/* site */}
      <rect x={60} y={120} width={270} height={300} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.25} />
      {[0, 1, 2].map((f) => (
        <line key={f} x1={60} y1={195 + f * 75} x2={330} y2={195 + f * 75} stroke={INK} strokeOpacity={0.12} />
      ))}
      <text x={72} y={142} fontSize={11} fill={INK} fillOpacity={0.5} className="font-mono">OFFICE · 4 FLOORS</text>
      <rect x={400} y={260} width={230} height={160} rx={8} fill="#fff" stroke={INK} strokeOpacity={0.25} />
      <text x={412} y={282} fontSize={11} fill={INK} fillOpacity={0.5} className="font-mono">PLANT / YARD</text>
      <rect x={90} y={360} width={60} height={50} rx={4} fill={INK} />
      <text x={120} y={390} textAnchor="middle" fontSize={9} fill="#fff" className="font-mono">EQUIP RM</text>

      {/* LAN */}
      <g style={on(0)}>
        {[0, 1, 2, 3].map((f) => (
          <g key={f}>
            <path d={`M150 385 H 175 V ${160 + f * 75}`} stroke={COPPER} strokeWidth={2} fill="none" />
            {[0, 1, 2].map((a) => (
              <g key={a}>
                <circle cx={205 + a * 40} cy={158 + f * 75} r={7} fill={COPPER} />
                <circle cx={205 + a * 40} cy={158 + f * 75} r={16} fill="none" stroke={COPPER} strokeOpacity={0.35} className="zi-pulse" />
              </g>
            ))}
          </g>
        ))}
      </g>
      {/* Private 5G */}
      <g style={on(1)}>
        <path d="M560 300 l-10 70 h20 z" fill={SIG} />
        {[40, 80, 120].map((r) => (
          <circle key={r} cx={560} cy={300} r={r} fill="none" stroke={SIG} strokeOpacity={0.4} className="zi-pulse" />
        ))}
        <rect x={430} y={360} width={44} height={50} rx={3} fill={INK} />
        <text x={452} y={430} textAnchor="middle" fontSize={9.5} fill={INK} className="font-mono">EDGE</text>
        <path d="M474 385 H 550" stroke={SIG} strokeWidth={2} className="zi-flow" />
      </g>
      {/* Telecom */}
      <g style={on(2)}>
        <path d="M20 470 C 80 470, 60 400, 90 395" stroke={FIBER} strokeWidth={4} fill="none" />
        <path d="M20 470 C 80 470, 60 400, 90 395" stroke={INK} strokeWidth={1.5} fill="none" className="zi-flow" />
        <text x={24} y={500} fontSize={11} fill={INK} className="font-mono">CARRIER FIBER HANDOFF</text>
        <path d="M150 395 C 300 470, 420 470, 640 470" stroke={FIBER} strokeWidth={3} fill="none" />
        <text x={640} y={496} textAnchor="end" fontSize={11} fill={INK} className="font-mono">CROSS-CONNECT</text>
      </g>
      <Tag x={60} y={40} text={["LAN", "PRIVATE 5G", "TELECOM"][step]} tone="signal" />
      <text x={60} y={92} fontSize={15} fontWeight={500} fill={INK}>
        {["Switches, Wi-Fi access points and user ports", "Private 5G radios with edge compute", "Carrier fiber, routers and cross-connects"][step]}
      </text>
    </Svg>
  );
}
