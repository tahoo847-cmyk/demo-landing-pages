"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { box, iso, isoCircle, line, d, type Pt } from "./iso";

/* ---------- Content ---------- */
const LAYERS = [
  {
    n: "01",
    name: "Compute",
    sub: "GPU · HPC · AI / ML",
    text: "Advanced GPU computing environments designed around artificial intelligence, machine learning, and high-performance workloads.",
  },
  {
    n: "02",
    name: "Power",
    sub: "Supply · Distribution",
    text: "Infrastructure planning focused on the energy requirements of increasingly demanding computing environments.",
  },
  {
    n: "03",
    name: "Cooling",
    sub: "Thermal management",
    text: "Thermal management strategies intended to support efficient, high-density computing systems.",
  },
  {
    n: "04",
    name: "Network",
    sub: "Fabric · Connectivity",
    text: "Connectivity architecture designed around data-intensive workloads and distributed computing environments.",
  },
];
const STAGES = ["System", "Compute", "Power", "Cooling", "Network", "Unified"];

/* ---------- Geometry (isometric, 10 × 10 unit slabs) ---------- */
const U = 24;
const T = 0.35; // slab thickness
const P = (x: number, y: number, z: number): Pt => {
  const [a, b] = iso(x - 5, y - 5, z, U);
  return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; // identical on server and client
};
const GAP_STACKED = 66;
const GAP_EXPLODED = 148;
const offsets = (gap: number) => [0, 1, 2, 3].map((i) => (i - 1.5) * gap);

// Risers pass vertically through the stack at three points of the slab.
const RISER_PTS: Pt[] = [P(1, 9, 0), P(9, 1, 0), P(9, 9, 0)];
const riserAttrs = (gap: number) => {
  const o = offsets(gap);
  return RISER_PTS.map(([x, y]) => ({ x1: x, x2: x, y1: o[0] + y, y2: o[3] + y - T * U }));
};

function Slab({ i }: { i: number }) {
  const s = box(0, 0, 0, 10, 10, T, U);
  const grid = [2, 4, 6, 8];
  return (
    <g>
      <polygon points={s.left} fill="url(#an-side-l)" stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" />
      <polygon points={s.right} fill="url(#an-side-r)" stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" />
      <polygon points={s.top} fill="url(#an-top)" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
      {grid.map((k) => (
        <g key={k} stroke="rgba(255,255,255,0.06)" strokeWidth="0.6">
          <line {...line(P(k, 0, T), P(k, 10, T))} />
          <line {...line(P(0, k, T), P(10, k, T))} />
        </g>
      ))}
      <polygon className={`an-edge an-edge-${i}`} points={s.top} fill="none" stroke="#ff5a1f" strokeWidth="1.4" opacity="0" />
    </g>
  );
}

function Box({ x, y, z, w, dp, h, top = "url(#an-box-t)" }: { x: number; y: number; z: number; w: number; dp: number; h: number; top?: string }) {
  const b = box(x - 5, y - 5, z, w, dp, h, U);
  return (
    <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.6">
      <polygon points={b.left} fill="url(#an-box-l)" />
      <polygon points={b.right} fill="url(#an-box-r)" />
      <polygon points={b.top} fill={top} />
    </g>
  );
}

function ComputeLayer() {
  const racks: { x: number; y: number }[] = [];
  [2, 6.2].forEach((y) => [0, 1, 2, 3, 4].forEach((k) => racks.push({ x: 1 + k * 1.6, y })));
  const H = 2.3;
  return (
    <g>
      {racks.map((r, idx) => (
        <g key={idx}>
          <Box x={r.x} y={r.y} z={T} w={1.4} dp={1.6} h={H} />
          {[1, 2, 3, 4, 5].map((k) => (
            <line key={k} {...line(P(r.x + 0.12, r.y + 1.6, T + k * 0.38), P(r.x + 1.28, r.y + 1.6, T + k * 0.38))} stroke="rgba(255,255,255,0.18)" strokeWidth="0.6" />
          ))}
          {[1, 3].map((k) => {
            const [cx, cy] = P(r.x + 1.15, r.y + 1.6, T + k * 0.38 + 0.18);
            return (
              <circle
                key={k}
                className="an-led"
                cx={cx}
                cy={cy}
                r="1.3"
                fill={(idx + k) % 3 === 0 ? "#ff5a1f" : "#d3d8de"}
                style={{ animationDelay: `${((idx * 7 + k * 3) % 10) * 0.23}s` }}
              />
            );
          })}
        </g>
      ))}
      {/* Cold aisle marker */}
      <path d={d([P(0.8, 4.9, T), P(9.2, 4.9, T)])} stroke="rgba(255,90,31,0.55)" strokeWidth="0.8" strokeDasharray="2 4" />
    </g>
  );
}

function Cylinder({ x, y, r, h }: { x: number; y: number; r: number; h: number }) {
  const b = isoCircle(x - 5, y - 5, T, r, U);
  const tp = isoCircle(x - 5, y - 5, T + h, r, U);
  const side = `M${b.cx - b.rx} ${tp.cy}L${b.cx - b.rx} ${b.cy}A${b.rx} ${b.ry} 0 0 0 ${b.cx + b.rx} ${b.cy}L${b.cx + b.rx} ${tp.cy}Z`;
  return (
    <g stroke="rgba(255,255,255,0.16)" strokeWidth="0.6">
      <path d={side} fill="url(#an-cyl)" />
      {[-0.5, 0, 0.5].map((f) => (
        <line key={f} x1={b.cx + f * b.rx} x2={b.cx + f * b.rx} y1={tp.cy + 3} y2={b.cy + b.ry * Math.sqrt(1 - f * f) - 2} stroke="rgba(255,255,255,0.1)" />
      ))}
      <ellipse cx={tp.cx} cy={tp.cy} rx={tp.rx} ry={tp.ry} fill="url(#an-box-t)" />
      <ellipse cx={tp.cx} cy={tp.cy} rx={tp.rx * 0.45} ry={tp.ry * 0.45} fill="none" stroke="rgba(255,255,255,0.25)" />
    </g>
  );
}

function PowerLayer() {
  return (
    <g>
      {/* Busbars on the floor */}
      <path d={d([P(2.4, 2.4, T), P(4.2, 2.4, T)])} stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
      <path className="an-power-bus" d={d([P(2.6, 5, T), P(8.6, 5, T), P(8.6, 8.6, T)])} stroke="#ff5a1f" strokeWidth="1.1" fill="none" />
      <path d={d([P(2.6, 7.6, T), P(6, 7.6, T)])} stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" />
      {[0, 1, 2, 3].map((k) => (
        <Box key={k} x={4.3 + k * 1.2} y={1.3} z={T} w={1.05} dp={1.2} h={1.6} />
      ))}
      {[2.4, 5, 7.6].map((y) => (
        <Cylinder key={y} x={1.9} y={y} r={0.75} h={1.3} />
      ))}
      <Box x={6.6} y={6.6} z={T} w={2.4} dp={1.4} h={0.9} />
    </g>
  );
}

function CoolingLayer() {
  const units: { x: number; y: number }[] = [];
  [1.2, 5.4].forEach((y) => [1, 3.9, 6.8].forEach((x) => units.push({ x, y })));
  return (
    <g>
      <path d={d([P(0.6, 9.1, T + 0.12), P(9.3, 9.1, T + 0.12), P(9.3, 0.8, T + 0.12)])} stroke="#9aa4af" strokeWidth="1.4" fill="none" />
      <path d={d([P(0.6, 9.5, T + 0.12), P(9.6, 9.5, T + 0.12), P(9.6, 0.8, T + 0.12)])} stroke="#ffb894" strokeWidth="1.4" fill="none" />
      {units.map((p, i) => {
        const c = isoCircle(p.x + 1.1 - 5, p.y + 1.1 - 5, T + 0.9, 0.78, U);
        return (
          <g key={i}>
            <Box x={p.x} y={p.y} z={T} w={2.2} dp={2.2} h={0.9} />
            <ellipse cx={c.cx} cy={c.cy} rx={c.rx} ry={c.ry} fill="#14171c" stroke="rgba(255,255,255,0.22)" strokeWidth="0.6" />
            <ellipse className="an-spin" cx={c.cx} cy={c.cy} rx={c.rx * 0.72} ry={c.ry * 0.72} fill="none" stroke="#9aa4af" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx={c.cx} cy={c.cy} r="1.6" fill="#d3d8de" />
          </g>
        );
      })}
      <g className="an-heat-group">
        {units.map((p, i) => {
          const [x, y] = P(p.x + 1.1, p.y + 1.1, T + 1.1);
          return (
            <path
              key={i}
              className="an-heat"
              d={`M${x} ${y}c-4 -6 4 -10 0 -16c-4 -6 4 -10 0 -16`}
              fill="none"
              stroke={i % 2 ? "#ffb894" : "#d3d8de"}
              strokeWidth="1"
              style={{ animationDelay: `${i * 0.45}s` }}
            />
          );
        })}
      </g>
    </g>
  );
}

const SPINES: Pt[] = [
  [3.2, 2.6],
  [6.8, 2.6],
];
const LEAVES: Pt[] = [
  [1.6, 7.2],
  [3.9, 7.2],
  [6.1, 7.2],
  [8.4, 7.2],
];
const NODE = 0.9;
const NODE_H = 0.45;

function NetworkLayer() {
  const top = (p: Pt) => P(p[0], p[1], T + NODE_H);
  const links: string[] = [];
  LEAVES.forEach((l) => SPINES.forEach((s) => links.push(d([top(l), top(s)]))));
  links.push(d([top(SPINES[1]), P(10.6, 2.6, T + NODE_H)]));
  return (
    <g>
      {links.map((p, i) => (
        <path key={i} className="an-link" d={p} pathLength={1} fill="none" stroke="rgba(211,216,222,0.55)" strokeWidth="0.9" />
      ))}
      <g className="an-pulses">
        {links.map((p, i) => (
          <path
            key={i}
            className="an-pulse"
            d={p}
            pathLength={1}
            fill="none"
            stroke="#ff5a1f"
            strokeWidth="1.8"
            strokeDasharray="0.07 0.93"
            style={{ animationDelay: `${(i % 4) * 0.55}s` }}
          />
        ))}
      </g>
      {[...SPINES, ...LEAVES].map((p, i) => (
        <g key={i}>
          <Box x={p[0] - NODE / 2} y={p[1] - NODE / 2} z={T} w={NODE} dp={NODE} h={NODE_H} top={i < 2 ? "#ff5a1f" : "url(#an-box-t)"} />
        </g>
      ))}
    </g>
  );
}

const LAYER_ART = [ComputeLayer, PowerLayer, CoolingLayer, NetworkLayer];

function Label({ i }: { i: number }) {
  const [rx, ry] = P(10, 0, T);
  const y = ry - 4;
  return (
    <g className="an-label">
      <line x1={rx + 6} x2={rx + 58} y1={y} y2={y} stroke="rgba(255,255,255,0.35)" strokeWidth="0.7" />
      <circle cx={rx + 6} cy={y} r="2" fill="#ff5a1f" />
      <text x={rx + 66} y={y + 4} className="font-mono" fontSize="12" letterSpacing="1.4" fill="#ff5a1f">
        {LAYERS[i].n}
      </text>
      <text x={rx + 90} y={y + 4} className="font-mono" fontSize="12" letterSpacing="1.4" fill="#ecece9">
        {LAYERS[i].name.toUpperCase()}
      </text>
      <text x={rx + 66} y={y + 21} className="font-mono" fontSize="9.5" letterSpacing="1" fill="rgba(236,236,233,0.45)">
        {LAYERS[i].sub.toUpperCase()}
      </text>
    </g>
  );
}

function SystemArt() {
  const ex = offsets(GAP_EXPLODED);
  const risers = riserAttrs(GAP_EXPLODED);
  const bracket = (x: number, y: number, sx: number, sy: number) => d([[x + 26 * sx, y], [x, y], [x, y + 26 * sy]]);
  return (
    <svg
      viewBox="-250 -440 770 820"
      className="an-svg h-full w-full overflow-visible"
      role="img"
      aria-label="Conceptual exploded diagram of four infrastructure layers: compute, power, cooling and network. Illustrative only — not a ZenG facility."
    >
      <defs>
        <linearGradient id="an-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b424c" />
          <stop offset="0.55" stopColor="#262b33" />
          <stop offset="1" stopColor="#1d2128" />
        </linearGradient>
        <linearGradient id="an-side-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#262b33" />
          <stop offset="1" stopColor="#16191e" />
        </linearGradient>
        <linearGradient id="an-side-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#30363f" />
          <stop offset="1" stopColor="#1b1f26" />
        </linearGradient>
        <linearGradient id="an-box-t" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6b7380" />
          <stop offset="1" stopColor="#3d444e" />
        </linearGradient>
        <linearGradient id="an-box-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a414b" />
          <stop offset="1" stopColor="#23282f" />
        </linearGradient>
        <linearGradient id="an-box-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a5562" />
          <stop offset="1" stopColor="#2b3139" />
        </linearGradient>
        <linearGradient id="an-cyl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b3139" />
          <stop offset="0.35" stopColor="#8a939e" />
          <stop offset="0.6" stopColor="#4a5562" />
          <stop offset="1" stopColor="#1b1f26" />
        </linearGradient>
      </defs>

      <g className="an-stack">
        {/* Back to front: network at the bottom, compute on top */}
        {[3, 2, 1, 0].map((i) => {
          const Art = LAYER_ART[i];
          return (
            <g key={i} className={`an-layer an-layer-${i}`} transform={`translate(0 ${ex[i]})`}>
              <Slab i={i} />
              <Art />
              <Label i={i} />
            </g>
          );
        })}

        <g className="an-risers" stroke="#ff5a1f" strokeWidth="1" strokeDasharray="4 4">
          {risers.map((r, k) => (
            <line key={k} className={`an-riser an-riser-${k} an-flow`} {...r} />
          ))}
        </g>

        <g className="an-brackets" stroke="#ff5a1f" strokeWidth="1.2" fill="none" opacity="0">
          <path d={bracket(-246, -300, 1, 1)} />
          <path d={bracket(246, -300, -1, 1)} />
          <path d={bracket(-246, 250, 1, -1)} />
          <path d={bracket(246, 250, -1, -1)} />
        </g>
      </g>
    </svg>
  );
}

export default function InfrastructureAnatomy() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const reduce = prefersReducedMotion();
      const mm = gsap.matchMedia();

      // Headline reveal (all modes with motion)
      if (!reduce) {
        gsap.fromTo(
          ".an-word",
          { yPercent: 110 },
          {
            yPercent: 0,
            stagger: 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: ".an-title", start: "top 92%", end: "top 55%", scrub: 0.7 },
          }
        );
        gsap.fromTo(
          ".an-fade",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".an-head", start: "top 85%", end: "top 50%", scrub: 0.6 } }
        );
      }

      /* ---------- Desktop: pinned, scroll-driven exploded view ---------- */
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        section.dataset.mode = "pin";
        const layers = [0, 1, 2, 3].map((i) => section.querySelector<SVGGElement>(`.an-layer-${i}`)!);
        const edges = [0, 1, 2, 3].map((i) => section.querySelector(`.an-edge-${i}`)!);
        const risers = [0, 1, 2].map((k) => section.querySelector(`.an-riser-${k}`)!);
        const panels = gsap.utils.toArray<HTMLElement>(".an-panel", section);
        const segs = gsap.utils.toArray<HTMLElement>(".an-seg-fill", section);
        const segLabels = gsap.utils.toArray<HTMLElement>(".an-seg-label", section);
        const stOff = offsets(GAP_STACKED);
        const exOff = offsets(GAP_EXPLODED);
        const rStack = riserAttrs(GAP_STACKED);
        const rEx = riserAttrs(GAP_EXPLODED);

        // Initial: the complete, compact system.
        layers.forEach((l, i) => gsap.set(l, { y: stOff[i], x: 0, opacity: 1 }));
        risers.forEach((r, k) => gsap.set(r, { attr: rStack[k], opacity: 0 }));
        gsap.set(".an-link", { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set([".an-pulses", ".an-heat-group"], { opacity: 0 });
        gsap.set(panels, { autoAlpha: 0, y: 24 });
        gsap.set(panels[0], { autoAlpha: 1, y: 0 });
        gsap.set(segs, { scaleX: 0 });
        gsap.set(segs[0], { scaleX: 1 });
        gsap.set(segLabels, { opacity: 0.4 });
        gsap.set(segLabels[0], { opacity: 1 });

        // The stack rises into place as the section arrives.
        gsap.fromTo(
          ".an-stack",
          { y: 90, opacity: 0 },
          { y: 0, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: section, start: "top 85%", end: "top top", scrub: 0.6 } }
        );

        const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 0.7 } });
        const focus = (k: number, at: number) => {
          // Panels + progress
          tl.to(panels, { autoAlpha: 0, y: -16, duration: 0.35 }, at);
          tl.fromTo(panels[k], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45 }, at + 0.3);
          tl.to(segs[k], { scaleX: 1, duration: 0.5 }, at);
          segLabels.forEach((s, j) => tl.to(s, { opacity: j === k ? 1 : 0.4, duration: 0.3 }, at));
          // Layer emphasis: the active layer steps forward, the rest recede.
          const active = k >= 1 && k <= 4 ? k - 1 : -1;
          layers.forEach((l, i) =>
            tl.to(l, { opacity: active < 0 || i === active ? 1 : 0.22, x: i === active ? -22 : 0 }, at)
          );
          edges.forEach((e, i) => tl.to(e, { opacity: i === active ? 1 : 0 }, at));
        };

        tl.to({}, { duration: 0.5 }, 0); // hold the complete system
        // 01 Compute — the system opens up
        layers.forEach((l, i) => tl.to(l, { y: exOff[i], duration: 0.9 }, 0.5));
        risers.forEach((r, k) => tl.to(r, { attr: rEx[k], duration: 0.9 }, 0.5));
        focus(1, 0.6);
        // 02 Power — connection lines run through the stack
        focus(2, 1.8);
        tl.to(risers, { opacity: 1, duration: 0.5, stagger: 0.1 }, 1.9);
        // 03 Cooling — thermal indicators
        focus(3, 3);
        tl.to(".an-heat-group", { opacity: 1, duration: 0.5 }, 3.1);
        // 04 Network — links draw, then traffic
        focus(4, 4.2);
        tl.to(".an-link", { strokeDashoffset: 0, duration: 0.8, stagger: 0.04, ease: "power2.out" }, 4.2);
        tl.to(".an-pulses", { opacity: 1, duration: 0.4 }, 4.8);
        tl.to(".an-heat-group", { opacity: 0.35, duration: 0.5 }, 4.2);
        // 05 Unified — everything returns to one system
        focus(5, 5.4);
        layers.forEach((l, i) => tl.to(l, { y: stOff[i], duration: 0.9 }, 5.4));
        risers.forEach((r, k) => tl.to(r, { attr: rStack[k], duration: 0.9 }, 5.4));
        tl.to(".an-brackets", { opacity: 1, duration: 0.6 }, 5.9);
        tl.to({}, { duration: 0.5 }, 6.5);

        gsap.timeline({
          scrollTrigger: {
            trigger: ".an-pin",
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 2.6)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        }).add(tl);

        return () => {
          delete section.dataset.mode;
        };
      });

      /* ---------- Tablet / mobile: lightweight sequential reveal ---------- */
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".an-svg-wrap",
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: ".an-svg-wrap", start: "top 90%", end: "top 55%", scrub: 0.6 } }
        );
        gsap.utils.toArray<HTMLElement>(".an-panel", section).forEach((p) =>
          gsap.fromTo(
            p,
            { opacity: 0, y: 30 },
            { opacity: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: p, start: "top 92%", end: "top 65%", scrub: 0.6 } }
          )
        );
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      id="about-foundation"
      ref={root}
      aria-labelledby="an-title"
      className="an relative bg-ink text-paper"
    >
      <div className="an-pin relative overflow-hidden">
        <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.07] invert" />

        <div className="relative mx-auto grid h-full max-w-[1680px] gap-10 px-5 pb-16 pt-[12vh] md:px-10 lg:grid-cols-12 lg:grid-rows-[100%] lg:gap-6 lg:pb-0 lg:pt-0">
          {/* ---------- Copy column ---------- */}
          <div className="an-copy flex flex-col max-lg:contents lg:col-span-5 lg:h-full lg:pb-[14vh] lg:pt-[11vh]">
            <div className="an-head max-lg:order-1">
              <div className="an-fade flex items-center justify-between border-t border-white/15 pt-4">
                <p className="label flex items-center gap-2.5">
                  <span className="h-[7px] w-[7px] bg-signal" /> 02 / The foundation
                </p>
                <p className="label text-white/45">Conceptual model</p>
              </div>
              <h2
                id="an-title"
                className="an-title mt-7 text-[clamp(2.2rem,3.9vw,4.6rem)] font-medium leading-[0.96] tracking-[-0.048em]"
              >
                {["Intelligence has a", "physical foundation."].map((l, i) => (
                  <span key={i} className="ab-mask">
                    <span className={`an-word ${i ? "text-white/45" : ""}`}>{i ? l : `${l} `}</span>
                  </span>
                ))}
              </h2>
              <p className="an-fade mt-5 max-w-[46ch] text-[clamp(14.5px,1.05vw,16.5px)] leading-[1.55] text-white/70">
                Behind every intelligent system is an interconnected infrastructure ecosystem. Compute, power, cooling,
                and networking must work together to support increasingly complex technological demands.
              </p>
            </div>

            {/* Progress indicator (pinned mode) */}
            <div className="an-progress mt-7 hidden gap-2" aria-hidden>
              {STAGES.map((s, i) => (
                <div key={s} className="min-w-0 flex-1">
                  <div className="relative h-[2px] bg-white/12">
                    <span className="an-seg-fill absolute inset-0 origin-left bg-signal" />
                  </div>
                  <p className="an-seg-label label mt-2.5 truncate text-[9.5px] text-paper">
                    0{i} {s}
                  </p>
                </div>
              ))}
            </div>

            {/* Stage panels */}
            <div className="an-panels max-lg:order-3 lg:mt-auto">
              <Panel cls="an-panel-intro" n="00" title="Four layers. One foundation." text="Scroll to separate the conceptual layers behind AI-ready infrastructure." />
              {LAYERS.map((l) => (
                <Panel key={l.n} n={l.n} title={l.name} text={l.text} sub={l.sub} />
              ))}
              <Panel
                cls="an-panel-unified"
                n="05"
                title="Designed to work as one."
                text="Compute, power, cooling, and networking planned together — each layer shaping the requirements of the others."
              />
            </div>

          </div>

          {/* ---------- Visual ---------- */}
          <div className="an-svg-wrap relative max-lg:order-2 lg:col-span-7 lg:h-full lg:pb-[13vh] lg:pt-[9vh]">
            <div className="relative mx-auto aspect-[770/820] max-h-full w-full max-w-[760px] lg:h-full lg:w-auto">
              <SystemArt />
            </div>
            <p className="label absolute bottom-[5vh] right-0 hidden text-[10px] text-white/35 lg:block">
              Fig. 02 — Conceptual system model. Not a ZenG facility.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Panel({ n, title, text, sub, cls = "" }: { n: string; title: string; text: string; sub?: string; cls?: string }) {
  return (
    <article className={`an-panel ${cls} border-t border-white/15 py-5`}>
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[13px] text-signal">{n}</span>
        <div className="min-w-0">
          <h3 className="text-[clamp(1.5rem,2.1vw,2.3rem)] font-medium leading-[1.02] tracking-[-0.035em]">{title}</h3>
          {sub && <p className="label mt-2 text-[10px] text-white/45">{sub}</p>}
          <p className="mt-3 max-w-[42ch] text-[14.5px] leading-[1.5] text-white/70">{text}</p>
        </div>
      </div>
    </article>
  );
}

