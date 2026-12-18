"use client";

import { useState } from "react";

const INK = "#0e1013";
const SIG = "#ff5a1f";
const SOFT = "#ffb894";
const STEEL = "#9aa4af";
const OK = "#1f9d55";
const BLUE = "#3f6fd1";
const FIBER = "#e3a514";

function Pills({ items, value, onChange, dark = false, label }: { items: string[]; value: number; onChange: (i: number) => void; dark?: boolean; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <button
          key={t}
          role="tab"
          type="button"
          aria-selected={i === value}
          onClick={() => onChange(i)}
          className={`rounded-full border px-4 py-2 text-[14px] font-medium transition-colors duration-300 ${
            i === value ? "border-signal bg-signal text-white" : dark ? "border-white/20 text-white/75 hover:border-white/50" : "border-ink/15 text-ink/75 hover:border-ink/40"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

function Panel({ children, dark = false, caption }: { children: React.ReactNode; dark?: boolean; caption?: string }) {
  return (
    <figure className={`zi-grid-bg relative overflow-hidden rounded-[22px] border ${dark ? "border-white/10 bg-ink-2" : "border-line bg-card"}`}>
      {children}
      {caption && <figcaption className={`label border-t px-4 py-3 text-[10px] ${dark ? "border-white/10 text-white/50" : "border-line text-mute"}`}>{caption}</figcaption>}
    </figure>
  );
}

/* ---------------- Fiber: where fiber goes ---------------- */
export function SignalFlow() {
  const [view, setView] = useState(0);
  const views = [
    { t: "AI clusters", d: "GPU to leaf, leaf to spine. Short, dense, high-count runs." },
    { t: "Data halls", d: "Row-to-row trunks through distribution areas to the meet-me room." },
    { t: "Campus and telecom", d: "Building-to-building links and the carrier handoff." },
  ];
  const leaf = [140, 270];
  const spine = [110, 300];
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Pills items={views.map((v) => v.t)} value={view} onChange={setView} dark label="Fiber applications" />
        <p className="max-w-[46ch] text-[15px] text-white/65">{views[view].d}</p>
      </div>
      <Panel dark caption="Illustrative signal path · 100G to 800G">
        <div className="overflow-x-auto overscroll-x-contain sm:overflow-visible">
        <div className="relative aspect-[8/4] w-[640px] max-w-none sm:w-full lg:aspect-auto lg:h-[min(58vh,520px)] lg:min-h-[380px]">
          <svg viewBox="0 0 800 400" className="absolute inset-0 h-full w-full" role="img" aria-label={`Fiber signal flow: ${views[view].t}`}>
            {view === 0 && (
              <g>
                {Array.from({ length: 8 }, (_, i) => (
                  <g key={i}>
                    <rect x={60} y={40 + i * 42} width={110} height={30} rx={4} fill="#1b1f26" stroke="#ffffff" strokeOpacity={0.15} />
                    <text x={74} y={60 + i * 42} fontSize={11} fill="#fff" fillOpacity={0.7} className="font-mono">GPU {String(i + 1).padStart(2, "0")}</text>
                    {leaf.map((ly) => (
                      <path key={ly} d={`M170 ${55 + i * 42} C 280 ${55 + i * 42}, 300 ${ly}, 370 ${ly}`} stroke={FIBER} strokeOpacity={0.35} strokeWidth={1.5} fill="none" />
                    ))}
                    <path d={`M170 ${55 + i * 42} C 280 ${55 + i * 42}, 300 ${leaf[i % 2]}, 370 ${leaf[i % 2]}`} stroke={SIG} strokeWidth={2} fill="none" className="zi-flow" style={{ animationDelay: `${i * 0.15}s` }} />
                  </g>
                ))}
                {leaf.map((ly, i) => (
                  <g key={ly}>
                    <rect x={370} y={ly - 22} width={120} height={44} rx={8} fill={SIG} />
                    <text x={430} y={ly + 5} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff">LEAF {i + 1}</text>
                    {spine.map((sy) => (
                      <path key={sy} d={`M490 ${ly} C 560 ${ly}, 580 ${sy}, 640 ${sy}`} stroke={SOFT} strokeWidth={2} fill="none" className="zi-flow" />
                    ))}
                  </g>
                ))}
                {spine.map((sy, i) => (
                  <g key={sy}>
                    <rect x={640} y={sy - 26} width={110} height={52} rx={8} fill="#fff" />
                    <text x={695} y={sy + 5} textAnchor="middle" fontSize={12} fontWeight={600} fill={INK}>SPINE {i + 1}</text>
                  </g>
                ))}
              </g>
            )}
            {view === 1 && (
              <g>
                {[0, 1, 2, 3].map((r) => (
                  <g key={r}>
                    {Array.from({ length: 7 }, (_, k) => (
                      <rect key={k} x={60 + k * 46} y={50 + r * 80} width={38} height={50} rx={3} fill="#1b1f26" stroke="#fff" strokeOpacity={0.15} />
                    ))}
                    <text x={60} y={44 + r * 80} fontSize={10} fill="#fff" fillOpacity={0.5} className="font-mono">ROW {String.fromCharCode(65 + r)}</text>
                    <path d={`M382 ${75 + r * 80} C 450 ${75 + r * 80}, 470 200, 540 200`} stroke={SIG} strokeWidth={2.5} fill="none" className="zi-flow" />
                  </g>
                ))}
                <rect x={540} y={160} width={90} height={80} rx={8} fill={SIG} />
                <text x={585} y={205} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff">MDA</text>
                <path d="M630 200 H 690" stroke={SOFT} strokeWidth={3} className="zi-flow" />
                <rect x={690} y={160} width={80} height={80} rx={8} fill="#fff" />
                <text x={730} y={198} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={INK}>MEET-ME</text>
                <text x={730} y={214} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={INK}>ROOM</text>
              </g>
            )}
            {view === 2 && (
              <g>
                {[
                  [80, 120],
                  [80, 260],
                  [360, 80],
                  [360, 280],
                ].map(([x, y], i) => (
                  <g key={i}>
                    <rect x={x} y={y} width={140} height={90} rx={8} fill="#1b1f26" stroke="#fff" strokeOpacity={0.2} />
                    <text x={x + 12} y={y + 22} fontSize={10.5} fill="#fff" fillOpacity={0.6} className="font-mono">BLDG {i + 1}</text>
                  </g>
                ))}
                <path d="M220 165 C 290 165, 290 125, 360 125 M220 305 C 290 305, 290 325, 360 325 M150 210 V260 M430 170 V280" stroke={SIG} strokeWidth={2.5} fill="none" className="zi-flow" />
                <path d="M500 230 C 600 230, 640 200, 760 200" stroke={FIBER} strokeWidth={4} fill="none" />
                <path d="M500 230 C 600 230, 640 200, 760 200" stroke={INK} strokeWidth={1.5} fill="none" className="zi-flow" />
                <text x={756} y={186} textAnchor="end" fontSize={11} fill="#fff" fillOpacity={0.7} className="font-mono">CARRIER HANDOFF</text>
              </g>
            )}
          </svg>
        </div>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Testing: an example OTDR trace ---------------- */
export function OtdrTrace() {
  const events = [
    { x: 90, y: 86, t: "Launch", d: "Light enters the fiber. The tester measures from here." },
    { x: 250, y: 140, t: "Connector", d: "A small loss and a reflection where two connectors meet." },
    { x: 440, y: 186, t: "Splice", d: "A fusion splice shows as a small step down, with no reflection." },
    { x: 610, y: 226, t: "Bend", d: "A tight bend adds loss. It is found, relieved and retested." },
    { x: 720, y: 250, t: "End", d: "The far end. Length and total loss are recorded against the label." },
  ];
  const [on, setOn] = useState(1);
  const d =
    "M40 70 L70 70 L80 40 L92 86 L245 132 L250 112 L256 140 L436 180 L440 186 L604 220 L612 228 L716 248 L722 208 L728 300 L770 304";
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8" data-zr="draw">
        <Panel caption="Example trace · Tier 2 (OTDR) · values illustrative">
          <div className="overflow-x-auto overscroll-x-contain sm:overflow-visible">
          <div className="relative aspect-[8/4.2] w-[620px] max-w-none sm:w-full">
            <svg viewBox="0 0 800 340" className="absolute inset-0 h-full w-full" role="img" aria-label="Example OTDR trace with five events">
              {Array.from({ length: 9 }, (_, i) => (
                <line key={i} x1={40 + i * 90} y1={20} x2={40 + i * 90} y2={310} stroke={INK} strokeOpacity={0.07} />
              ))}
              {Array.from({ length: 6 }, (_, i) => (
                <line key={i} x1={40} y1={30 + i * 56} x2={770} y2={30 + i * 56} stroke={INK} strokeOpacity={0.07} />
              ))}
              <text x={44} y={332} fontSize={10} fill={INK} fillOpacity={0.5} className="font-mono">DISTANCE →</text>
              <text x={8} y={30} fontSize={10} fill={INK} fillOpacity={0.5} className="font-mono">dB</text>
              <path data-draw d={d} stroke={SIG} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
              {events.map((e, i) => (
                <g key={e.t} className="cursor-pointer" onClick={() => setOn(i)}>
                  <line x1={e.x} y1={e.y + 12} x2={e.x} y2={300} stroke={i === on ? SIG : INK} strokeOpacity={i === on ? 0.6 : 0.15} strokeDasharray="3 4" />
                  <circle cx={e.x} cy={e.y} r={i === on ? 9 : 6} fill={i === on ? SIG : "#fff"} stroke={SIG} strokeWidth={2} />
                  <text x={e.x} y={318} textAnchor="middle" fontSize={11} fill={INK} fillOpacity={i === on ? 1 : 0.5} className="font-mono">
                    {e.t.toUpperCase()}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          </div>
        </Panel>
      </div>
      <div className="min-w-0 lg:col-span-4">
        <ul className="border-t border-line">
          {events.map((e, i) => (
            <li key={e.t} className="border-b border-line">
              <button type="button" onClick={() => setOn(i)} aria-pressed={i === on} className="flex w-full items-start gap-4 py-4 text-left">
                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${i === on ? "bg-signal" : "bg-ink/20"}`} />
                <span>
                  <span className={`block text-[16px] font-medium ${i === on ? "" : "text-ink/60"}`}>{e.t}</span>
                  {i === on && <span className="mt-1 block text-[14.5px] leading-[1.5] text-ink/70">{e.d}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Structured cabling: one naming plan ---------------- */
export function PanelMap() {
  const [port, setPort] = useState(6);
  const ports = Array.from({ length: 24 }, (_, i) => i);
  const label = (p: number) => `H2-C14-PP01-${String(p + 1).padStart(2, "0")}`;
  const far = (p: number) => `H2-D03-SW02-${String(p + 1).padStart(2, "0")}`;
  return (
    <Panel caption="Example naming plan · hall, cabinet, panel, port">
      <div className="grid gap-8 p-5 md:p-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label text-[10px] text-mute">Patch panel PP01 · cabinet C14 · tap a port</p>
          <div className="mt-4 rounded-xl bg-ink p-4">
            <div className="grid grid-cols-12 gap-1.5">
              {ports.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-label={`Port ${p + 1}`}
                  aria-pressed={p === port}
                  onMouseEnter={() => setPort(p)}
                  onFocus={() => setPort(p)}
                  onClick={() => setPort(p)}
                  className={`grid aspect-square place-items-center rounded-[5px] font-mono text-[9px] transition-colors ${p === port ? "bg-signal text-white" : "bg-[#2a2f38] text-white/50 hover:bg-[#3a404b]"}`}
                >
                  {p + 1}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-12 gap-1.5">
              {ports.map((p) => (
                <span key={p} className={`h-1.5 rounded-full ${p === port ? "bg-signal" : p % 6 === 0 ? "bg-[#3f6fd1]" : "bg-[#3f6fd1]/50"}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <p className="label text-[10px] text-mute">Printed on both ends</p>
          <div className="mt-4 space-y-3">
            {[
              ["Near end", label(port)],
              ["Far end", far(port)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line bg-white px-4 py-3">
                <p className="label text-[9.5px] text-mute">{k}</p>
                <p className="mt-1 font-mono text-[15px] tracking-tight">{v}</p>
              </div>
            ))}
            <div className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1f9d55]" />
              <p className="text-[14px]">Wire map, length and loss: pass</p>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

/* ---------------- Cyber security: layers of protection ---------------- */
export function DefenseRings() {
  const layers = [
    { t: "Virtual CISO", d: "Security plan, policies, vendor and audit support, senior advice on demand." },
    { t: "Penetration testing", d: "Networks and applications tested, findings ranked by risk, retested after fixes." },
    { t: "Monitoring", d: "Network and log monitoring, alerts with clear owners, regular reports." },
    { t: "Segmentation", d: "Separate management networks and building systems to limit how far a breach spreads." },
    { t: "Access control", d: "Who can enter and log in, least privilege, reviews when people leave." },
    { t: "AI security", d: "Control what data AI can see, test bots against misuse, log prompts and actions." },
  ];
  const [on, setOn] = useState(5);
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      <div className="relative mx-auto aspect-square w-full max-w-[520px] lg:col-span-6">
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" role="img" aria-label={`Security layers, ${layers[on].t} highlighted`}>
          {layers.map((l, i) => {
            const r = 190 - i * 30;
            const active = i === on;
            return (
              <circle
                key={l.t}
                cx={200}
                cy={200}
                r={r}
                fill={active ? (i === 5 ? SIG : "rgba(255,90,31,0.14)") : i === 5 ? INK : "transparent"}
                stroke={active ? SIG : "#ffffff"}
                strokeOpacity={active ? 1 : 0.18}
                strokeWidth={active ? 2 : 1}
                strokeDasharray={active || i === 5 ? undefined : "3 5"}
                className="cursor-pointer transition-all duration-500"
                onClick={() => setOn(i)}
              />
            );
          })}
          <text x={200} y={196} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff">YOUR AI</text>
          <text x={200} y={212} textAnchor="middle" fontSize={11} fontWeight={600} fill="#fff">AND DATA</text>
          <circle cx={200} cy={200} r={190} fill="none" stroke={SIG} strokeOpacity={0.3} className="zi-pulse" />
        </svg>
      </div>
      <ul className="border-t border-white/15 lg:col-span-6">
        {layers.map((l, i) => (
          <li key={l.t} className="border-b border-white/15">
            <button type="button" aria-pressed={i === on} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} className="flex w-full items-start gap-4 py-4 text-left">
              <span className="font-mono text-[11px] text-white/45">{String(6 - i).padStart(2, "0")}</span>
              <span>
                <span className={`block text-[18px] font-medium tracking-[-0.02em] ${i === on ? "text-signal" : "text-paper"}`}>{l.t}</span>
                <span className={`grid transition-[grid-template-rows] duration-500 ${i === on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <span className="overflow-hidden text-[14.5px] leading-[1.5] text-white/65">
                    <span className="block pt-1.5">{l.d}</span>
                  </span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Data analytics: raw data to a decision ---------------- */
export function PipelineFlow() {
  const nodes = [
    { t: "Connect", d: "Files, apps, sensors, databases" },
    { t: "Clean", d: "Gaps and duplicates fixed" },
    { t: "Store", d: "One trusted source" },
    { t: "See", d: "Reports and dashboards" },
    { t: "Use", d: "AI and forecasts" },
  ];
  const [on, setOn] = useState(3);
  return (
    <Panel caption="Illustrative data flow">
      <div className="p-5 md:p-8">
        <ol className="relative grid grid-cols-1 gap-3 sm:grid-cols-5">
          <span aria-hidden className="zi-flow absolute left-[10%] right-[10%] top-7 hidden h-0 border-t-2 border-dashed border-signal sm:block" />
          {nodes.map((n, i) => (
            <li key={n.t} className="relative">
              <button type="button" onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} aria-pressed={i === on} className="flex w-full items-center gap-3 text-left sm:flex-col sm:text-center">
                <span className={`relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 font-mono text-[12px] transition-colors ${i === on ? "border-signal bg-signal text-white" : "border-ink/15 bg-white"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-[17px] font-medium tracking-[-0.02em]">{n.t}</span>
                  <span className="block text-[13.5px] text-ink/60">{n.d}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          {[
            ["Racks deployed by hall", [40, 62, 55, 80, 92]],
            ["Tickets by response time", [70, 52, 44, 38, 30]],
            ["Links tested, pass rate", [88, 91, 95, 97, 99]],
          ].map(([t, v], k) => (
            <div key={t as string} className={`rounded-xl border border-line bg-white p-4 transition-opacity duration-500 ${on >= 3 ? "opacity-100" : "opacity-40"}`}>
              <p className="label text-[9.5px] text-mute">{t as string}</p>
              <div className="mt-4 flex h-20 items-end gap-2">
                {(v as number[]).map((h, i) => (
                  <span key={i} className="flex-1 rounded-t-[4px] transition-[height] duration-700" style={{ height: `${on >= 3 ? h : 8}%`, background: i === 4 ? SIG : k === 1 ? BLUE : INK, opacity: i === 4 ? 1 : 0.75 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="label mt-4 text-[9.5px] text-mute">Example dashboards · sample values</p>
      </div>
    </Panel>
  );
}

/* ---------------- AI solutions: good first projects ---------------- */
export function IntelMap() {
  const domains = [
    { t: "Customer service", items: ["Answer common questions", "Route the rest to a person", "Draft replies for review"] },
    { t: "Documents", items: ["Search manuals and contracts", "Pull data from forms", "Summarize long reports"] },
    { t: "Field teams", items: ["Ask a procedure by voice or text", "Turn photos into asset records", "Build the daily report"] },
    { t: "Operations", items: ["Spot unusual readings", "Forecast stock and spares", "Explain what changed"] },
  ];
  const [on, setOn] = useState(1);
  const pos = [
    [150, 110],
    [650, 110],
    [150, 330],
    [650, 330],
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-7">
        <Panel dark caption="Illustrative map of first AI projects">
          <div className="overflow-x-auto overscroll-x-contain sm:overflow-visible">
          <div className="relative aspect-[8/4.4] w-[600px] max-w-none sm:w-full">
            <svg viewBox="0 0 800 440" className="absolute inset-0 h-full w-full" role="img" aria-label={`AI use cases, ${domains[on].t} selected`}>
              {pos.map(([x, y], i) => (
                <path key={i} d={`M400 220 L${x} ${y}`} stroke={i === on ? SIG : "#ffffff"} strokeOpacity={i === on ? 1 : 0.15} strokeWidth={i === on ? 2.5 : 1.5} className={i === on ? "zi-flow" : ""} />
              ))}
              <circle cx={400} cy={220} r={70} fill={SIG} />
              <circle cx={400} cy={220} r={96} fill="none" stroke={SIG} strokeOpacity={0.35} className="zi-pulse" />
              <text x={400} y={214} textAnchor="middle" fontSize={13} fontWeight={600} fill="#fff">YOUR DATA</text>
              <text x={400} y={232} textAnchor="middle" fontSize={11} fill="#fff" fillOpacity={0.8}>with access rules</text>
              {domains.map((d, i) => (
                <g key={d.t} className="cursor-pointer" onClick={() => setOn(i)}>
                  <rect x={pos[i][0] - 95} y={pos[i][1] - 30} width={190} height={60} rx={30} fill={i === on ? "#fff" : "#1b1f26"} stroke="#fff" strokeOpacity={0.2} />
                  <text x={pos[i][0]} y={pos[i][1] + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={i === on ? INK : "#fff"}>
                    {d.t}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          </div>
        </Panel>
      </div>
      <div className="lg:col-span-5">
        <div className="flex flex-wrap gap-2">
          {domains.map((d, i) => (
            <button key={d.t} type="button" aria-pressed={i === on} onClick={() => setOn(i)} className={`rounded-full border px-4 py-2 text-[14px] font-medium transition-colors ${i === on ? "border-signal bg-signal text-white" : "border-ink/15 hover:border-ink/40"}`}>
              {d.t}
            </button>
          ))}
        </div>
        <ul className="mt-6 border-t border-line">
          {domains[on].items.map((it, i) => (
            <li key={it} className="flex items-baseline gap-4 border-b border-line py-4 text-[17px]">
              <span className="font-mono text-[11px] text-signal">{String(i + 1).padStart(2, "0")}</span>
              {it}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Crews: three levels, three disciplines ---------------- */
export type LevelSet = { discipline: string; levels: [string[], string[], string[]] };
export function LevelMatrix({ sets }: { sets: LevelSet[] }) {
  const [on, setOn] = useState(0);
  const names = [
    ["Level I", "Installer"],
    ["Level II", "Specialist"],
    ["Level III", "Lead"],
  ];
  return (
    <div>
      <Pills items={sets.map((s) => s.discipline)} value={on} onChange={setOn} label="Discipline" />
      <div className="mt-8 grid gap-4 md:grid-cols-3" role="tabpanel">
        {sets[on].levels.map((items, i) => (
          <div key={`${on}-${i}`} className="relative overflow-hidden rounded-[20px] border border-line bg-card p-6" style={{ animation: `zi-rise .5s ${i * 0.08}s both` }}>
            <div className="flex items-end justify-between">
              <p className="text-[clamp(2rem,3vw,2.8rem)] font-medium leading-none tracking-[-0.05em]">{names[i][0]}</p>
              <span className="label text-[10px] text-signal">{names[i][1]}</span>
            </div>
            <div className="mt-4 flex gap-1">
              {[0, 1, 2].map((k) => (
                <span key={k} className={`h-1.5 flex-1 rounded-full ${k <= i ? "bg-signal" : "bg-ink/10"}`} />
              ))}
            </div>
            <ul className="mt-6 space-y-3 text-[15px] leading-[1.45] text-ink/75">
              {items.map((it) => (
                <li key={it} className="flex gap-3">
                  <span className="mt-[0.55em] h-[5px] w-[5px] shrink-0 bg-signal" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <style>{`@keyframes zi-rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}

/* ---------------- Careers: role board ---------------- */
export type Role = { title: string; level: string; area: "Data center" | "AI and software"; duties: string[] };
export function RoleBoard({ roles }: { roles: Role[] }) {
  const filters = ["All roles", "Data center", "AI and software"] as const;
  const [f, setF] = useState(0);
  const [open, setOpen] = useState<string | null>(roles[0]?.title ?? null);
  const list = roles.filter((r) => f === 0 || r.area === filters[f]);
  return (
    <div>
      <Pills items={[...filters]} value={f} onChange={setF} label="Filter roles" />
      <ul className="mt-8 border-t border-line">
        {list.map((r) => {
          const on = open === r.title;
          return (
            <li key={r.title} className="border-b border-line">
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : r.title)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 py-5 text-left md:grid-cols-12 md:py-6">
                <span className="text-[clamp(1.25rem,2vw,1.9rem)] font-medium tracking-[-0.035em] md:col-span-6">{r.title}</span>
                <span className="label hidden text-[10.5px] text-mute md:col-span-3 md:block">{r.area}</span>
                <span className="hidden text-[14.5px] text-ink/60 md:col-span-2 md:block">{r.level}</span>
                <span className={`grid h-9 w-9 place-items-center justify-self-end rounded-full border border-ink/15 transition-transform duration-500 md:col-span-1 ${on ? "rotate-45 border-signal bg-signal text-white" : ""}`} aria-hidden>
                  +
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="overflow-hidden">
                  <div className="grid gap-4 pb-6 md:grid-cols-12">
                    <p className="text-[14.5px] text-ink/60 md:hidden">
                      {r.area} · {r.level}
                    </p>
                    <ul className="flex flex-wrap gap-2 md:col-span-9">
                      {r.duties.map((d) => (
                        <li key={d} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[14px]">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export { STEEL, OK };
