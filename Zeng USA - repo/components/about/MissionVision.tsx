"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/* =====================================================================
   Mission — a precision-machined ring (structure, foundation)
   ===================================================================== */
function MissionRing() {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const bolts = Array.from({ length: 12 }, (_, i) => i * 30);
  const rad = (a: number) => (a * Math.PI) / 180;
  const q = (n: number) => Math.round(n * 100) / 100; // identical on server and client
  const at = (r: number, a: number) => [q(200 + r * Math.cos(rad(a))), q(200 + r * Math.sin(rad(a)))] as const;
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible" role="img" aria-label="Abstract precision-engineered metallic ring">
      <defs>
        <linearGradient id="mv-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d3d8de" />
          <stop offset="0.3" stopColor="#6b7380" />
          <stop offset="0.55" stopColor="#2b3139" />
          <stop offset="0.8" stopColor="#9aa4af" />
          <stop offset="1" stopColor="#3d444e" />
        </linearGradient>
        <linearGradient id="mv-metal-2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9aa4af" />
          <stop offset="0.5" stopColor="#1b1f26" />
          <stop offset="1" stopColor="#6b7380" />
        </linearGradient>
        <radialGradient id="mv-hub" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ecece9" />
          <stop offset="0.45" stopColor="#6b7380" />
          <stop offset="1" stopColor="#1b1f26" />
        </radialGradient>
      </defs>

      {/* Construction lines (static) */}
      <g stroke="rgba(236,236,233,0.18)" strokeWidth="0.6" fill="none">
        <path d="M-30 200H430M200 -30V430" strokeDasharray="2 5" />
        <circle cx="200" cy="200" r="196" />
        <path d="M200 4 L196 -6 M200 4 L204 -6" />
      </g>
      <text x="214" y="-14" className="font-mono" fontSize="9" letterSpacing="1.2" fill="rgba(236,236,233,0.5)">
        Ø 392 / REF A
      </text>

      <g className="mv-ring-rot">
        {/* Tick scale */}
        <g stroke="rgba(236,236,233,0.55)" strokeWidth="0.8">
          {ticks.map((a) => {
            const [x1, y1] = at(a % 30 === 0 ? 168 : 176, a);
            const [x2, y2] = at(184, a);
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} strokeOpacity={a % 30 === 0 ? 1 : 0.45} />;
          })}
        </g>
        {/* Main machined ring */}
        <path
          d="M200 46a154 154 0 1 1 0 308a154 154 0 1 1 0-308ZM200 92a108 108 0 1 0 0 216a108 108 0 1 0 0-216Z"
          fill="url(#mv-metal)"
          fillRule="evenodd"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.8"
        />
        <circle cx="200" cy="200" r="131" fill="none" stroke="rgba(14,16,19,0.55)" strokeWidth="1.2" />
        {bolts.map((a) => {
          const [x, y] = at(131, a);
          return (
            <g key={a}>
              <circle cx={x} cy={y} r="6.5" fill="#1b1f26" stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" />
              <circle cx={x - 1.5} cy={y - 1.5} r="2" fill="rgba(255,255,255,0.35)" />
            </g>
          );
        })}
        <rect x="196" y="40" width="8" height="12" fill="#ff5a1f" />
      </g>

      {/* Counter-rotating inner assembly */}
      <g className="mv-ring-spin">
        <circle cx="200" cy="200" r="92" fill="none" stroke="rgba(236,236,233,0.25)" strokeDasharray="1 4" />
        {[0, 120, 240].map((a) => {
          const [x1, y1] = at(46, a);
          const [x2, y2] = at(100, a);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="url(#mv-metal-2)" strokeWidth="9" strokeLinecap="square" />;
        })}
        <circle cx="200" cy="200" r="54" fill="url(#mv-hub)" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
        <circle cx="200" cy="200" r="20" fill="#0e1013" stroke="rgba(255,255,255,0.3)" />
        <circle cx="200" cy="200" r="6" fill="#ff5a1f" />
      </g>
    </svg>
  );
}

/* =====================================================================
   Vision — an interconnected metallic lattice that expands outward
   ===================================================================== */
type V3 = [number, number, number];
const CORE: V3[] = [];
[-1, 1].forEach((a) =>
  [-1, 1].forEach((b) => {
    CORE.push([a, b, 0], [a, 0, b], [0, a, b]);
  })
);
const OUTER: V3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const CORE_EDGES: [number, number][] = [];
CORE.forEach((a, i) => CORE.forEach((b, j) => j > i && Math.abs(dist(a, b) - Math.SQRT2) < 1e-6 && CORE_EDGES.push([i, j])));
const OUTER_EDGES: [number, number][] = [];
OUTER.forEach((o, k) => CORE.forEach((c, i) => Math.abs(dist([o[0] * 2, o[1] * 2, o[2] * 2], c) - Math.SQRT2) < 1e-6 && OUTER_EDGES.push([k, i])));
const ACCENT_EDGES = new Set([0, 7, 15]);

function project(p: V3, rotY: number, tilt: number, scale = 1) {
  const [x0, y0, z0] = [p[0] * scale, p[1] * scale, p[2] * scale];
  const x1 = x0 * Math.cos(rotY) + z0 * Math.sin(rotY);
  const z1 = -x0 * Math.sin(rotY) + z0 * Math.cos(rotY);
  const y2 = y0 * Math.cos(tilt) - z1 * Math.sin(tilt);
  const z2 = y0 * Math.sin(tilt) + z1 * Math.cos(tilt);
  const f = 7 / (7 + z2);
  const r = (n: number) => Math.round(n * 10) / 10;
  return { x: r(200 + x1 * 92 * f), y: r(200 - y2 * 92 * f), z: z2, f };
}

function VisionLattice() {
  const ref = useRef<SVGSVGElement>(null);
  const R0 = 0.4;
  const TILT = 0.42;

  // Static first frame (server + reduced motion).
  const frame = (rot: number, e: number) => {
    const outerR = 1.25 + 0.95 * e;
    const core = CORE.map((p) => project(p, rot, TILT));
    const outer = OUTER.map((p) => project(p, rot, TILT, outerR));
    return { core, outer };
  };
  const initial = frame(R0, 1);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const wrap = svg.parentElement!;
    const cLines = Array.from(svg.querySelectorAll<SVGLineElement>(".vl-ce"));
    const oLines = Array.from(svg.querySelectorAll<SVGLineElement>(".vl-oe"));
    const cNodes = Array.from(svg.querySelectorAll<SVGCircleElement>(".vl-cn"));
    const oNodes = Array.from(svg.querySelectorAll<SVGGElement>(".vl-on"));
    const reduce = prefersReducedMotion();

    const draw = (rot: number) => {
      const raw = parseFloat(getComputedStyle(wrap).getPropertyValue("--expand"));
      const e = Number.isFinite(raw) ? raw : 1;
      const { core, outer } = frame(rot, e);
      CORE_EDGES.forEach(([a, b], i) => {
        const l = cLines[i];
        l.setAttribute("x1", String(core[a].x));
        l.setAttribute("y1", String(core[a].y));
        l.setAttribute("x2", String(core[b].x));
        l.setAttribute("y2", String(core[b].y));
        l.style.opacity = String(0.45 + 0.55 * Math.min(1, (core[a].f + core[b].f) / 2 - 0.4));
      });
      OUTER_EDGES.forEach(([k, i], n) => {
        const l = oLines[n];
        l.setAttribute("x1", String(outer[k].x));
        l.setAttribute("y1", String(outer[k].y));
        l.setAttribute("x2", String(core[i].x));
        l.setAttribute("y2", String(core[i].y));
        l.style.opacity = String(0.15 + 0.6 * e);
      });
      core.forEach((p, i) => {
        cNodes[i].setAttribute("cx", String(p.x));
        cNodes[i].setAttribute("cy", String(p.y));
        cNodes[i].setAttribute("r", String(Math.round(9 * p.f * 10) / 10));
      });
      outer.forEach((p, i) => {
        oNodes[i].setAttribute("transform", `translate(${p.x} ${p.y}) scale(${Math.round((0.55 + 0.45 * e) * p.f * 100) / 100})`);
        oNodes[i].style.opacity = String(0.35 + 0.65 * e);
      });
    };

    if (reduce) {
      draw(R0);
      return;
    }
    let raf = 0;
    let visible = false;
    const t0 = performance.now();
    const loop = (t: number) => {
      draw(R0 + ((t - t0) / 1000) * 0.16);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg ref={ref} viewBox="0 0 400 400" className="h-full w-full overflow-visible" role="img" aria-label="Abstract interconnected metallic lattice expanding outward">
      <defs>
        <radialGradient id="vl-sphere" cx="0.35" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#c4cad1" />
          <stop offset="0.75" stopColor="#4a5562" />
          <stop offset="1" stopColor="#1b1f26" />
        </radialGradient>
        <radialGradient id="vl-sphere-o" cx="0.35" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#ffd9c4" />
          <stop offset="0.4" stopColor="#ff5a1f" />
          <stop offset="1" stopColor="#8a2a08" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="rgba(14,16,19,0.12)" strokeWidth="0.6">
        <circle cx="200" cy="200" r="190" strokeDasharray="1 5" />
        <path d="M0 200H400M200 0V400" strokeDasharray="2 6" />
      </g>
      {OUTER_EDGES.map(([k, i], n) => (
        <line
          key={`o${n}`}
          className="vl-oe"
          x1={initial.outer[k].x}
          y1={initial.outer[k].y}
          x2={initial.core[i].x}
          y2={initial.core[i].y}
          stroke="#9aa4af"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}
      {CORE_EDGES.map(([a, b], i) => (
        <line
          key={`c${i}`}
          className="vl-ce"
          x1={initial.core[a].x}
          y1={initial.core[a].y}
          x2={initial.core[b].x}
          y2={initial.core[b].y}
          stroke={ACCENT_EDGES.has(i) ? "#ff5a1f" : "#4a5562"}
          strokeWidth={ACCENT_EDGES.has(i) ? 2 : 2.4}
          strokeLinecap="round"
        />
      ))}
      {initial.core.map((p, i) => (
        <circle key={`n${i}`} className="vl-cn" cx={p.x} cy={p.y} r={Math.round(9 * p.f * 10) / 10} fill={i === 4 ? "url(#vl-sphere-o)" : "url(#vl-sphere)"} />
      ))}
      {initial.outer.map((p, i) => (
        <g key={`on${i}`} className="vl-on" transform={`translate(${p.x} ${p.y})`}>
          <rect x="-6" y="-6" width="12" height="12" fill={i === 2 ? "#ff5a1f" : "#0e1013"} />
          <rect x="-11" y="-11" width="22" height="22" fill="none" stroke="rgba(14,16,19,0.35)" strokeWidth="0.8" />
        </g>
      ))}
    </svg>
  );
}

/* =====================================================================
   Section
   ===================================================================== */
export default function MissionVision() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        const stage = section.querySelector<HTMLElement>(".mv-stage")!;
        gsap.set(stage, { "--m": 64 });
        gsap.set(".mv-lattice", { "--expand": 0 });

        // Mission typography arrives through horizontal masks before the pin.
        gsap.fromTo(
          ".mv-m-reveal",
          { clipPath: "inset(0% 100% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            stagger: 0.12,
            ease: "power2.out",
            scrollTrigger: { trigger: section, start: "top 70%", end: "top 5%", scrub: 0.6 },
          }
        );
        gsap.fromTo(
          ".mv-ring-wrap",
          { scale: 0.78, opacity: 0 },
          { scale: 1, opacity: 1, ease: "power2.out", scrollTrigger: { trigger: section, start: "top 75%", end: "top top", scrub: 0.6 } }
        );

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: stage, start: "top top", end: "+=160%", pin: true, scrub: 0.8 },
        });
        tl.to(".mv-ring-rot", { rotation: 150, svgOrigin: "200 200", duration: 1.4 }, 0)
          .fromTo(".mv-seam-line", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 0)
          .to(stage, { "--m": 36, duration: 1, ease: "power2.inOut" }, 0.2)
          .to(".mv-ring-wrap", { xPercent: -14, scale: 0.9, duration: 1, ease: "power2.inOut" }, 0.2)
          .to(".mv-lattice", { "--expand": 1, duration: 1, ease: "power2.inOut" }, 0.3)
          .fromTo(
            ".mv-v-reveal",
            { clipPath: "inset(0% 0% 0% 100%)" },
            { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.1, duration: 0.5, ease: "power2.out" },
            0.6
          )
          .to({}, { duration: 0.2 });

        return () => {
          delete section.dataset.mode;
        };
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".mv-m-reveal, .mv-v-reveal").forEach((el) =>
          gsap.fromTo(
            el,
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 62%", scrub: 0.6 } }
          )
        );
        gsap.fromTo(
          ".mv-ring-rot",
          { rotation: 0 },
          { rotation: 120, svgOrigin: "200 200", ease: "none", scrollTrigger: { trigger: ".mv-m", start: "top bottom", end: "bottom top", scrub: true } }
        );
        gsap.fromTo(
          ".mv-lattice",
          { "--expand": 0 },
          { "--expand": 1, ease: "none", scrollTrigger: { trigger: ".mv-v", start: "top 85%", end: "center 50%", scrub: 0.6 } }
        );
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="about-purpose" ref={root} aria-labelledby="mv-title" className="mv relative">
      <h2 id="mv-title" className="sr-only">
        Our purpose: mission and vision
      </h2>
      <div className="mv-stage relative" style={{ ["--m" as string]: 64 }}>
        {/* ---------- Mission ---------- */}
        <div className="mv-m relative overflow-hidden bg-ink text-paper">
          <div className="mv-inner-m grid gap-12 px-5 pb-16 pt-[12vh] md:px-10 lg:grid-cols-[minmax(0,30vw)_minmax(0,1fr)] lg:gap-8 lg:pb-[15vh] lg:pt-[120px]">
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-t border-white/15 pt-4">
                <p className="label flex items-center gap-2.5">
                  <span className="h-[7px] w-[7px] bg-signal" /> 03 / Our purpose
                </p>
                <p className="label text-signal">Mission</p>
              </div>
              <h3 className="mt-10 text-[clamp(2.6rem,5.2vw,6rem)] font-medium leading-[0.94] tracking-[-0.052em] lg:mt-auto">
                <span className="mv-m-reveal block">Build the </span>
                <span className="mv-m-reveal block">foundation.</span>
              </h3>
              <p className="mv-m-reveal mt-7 max-w-[38ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-white/70">
                Our mission is to develop scalable, efficient, and forward-looking infrastructure that addresses the
                evolving demands of artificial intelligence and advanced computing.
              </p>
            </div>
            <div className="relative flex items-center justify-center">
              <div className="mv-ring-wrap aspect-square w-[min(100%,440px)] lg:w-[min(30vw,62vh)]">
                <MissionRing />
              </div>
              <p className="label absolute bottom-0 right-0 hidden text-[10px] text-white/40 lg:block">Fig. 03A — Structure</p>
            </div>
          </div>
        </div>

        {/* ---------- Vision ---------- */}
        <div className="mv-v relative overflow-hidden bg-paper-2 text-ink">
          <div className="mv-inner-v grid gap-12 px-5 pb-16 pt-[12vh] md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30vw)] lg:gap-8 lg:pb-[15vh] lg:pt-[120px]">
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-t border-line pt-4">
                <p className="label text-signal">Vision</p>
                <p className="label text-mute">Expansion</p>
              </div>
              <h3 className="mt-10 text-[clamp(2.6rem,5.2vw,6rem)] font-medium leading-[0.94] tracking-[-0.052em] lg:mt-auto">
                <span className="mv-v-reveal block">Expand the </span>
                <span className="mv-v-reveal block text-ink/45">possibilities.</span>
              </h3>
              <p className="mv-v-reveal mt-7 max-w-[38ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
                Our vision is to become a recognized AI infrastructure provider in the United States, contributing to
                the computing ecosystem that will support the next generation of technological innovation.
              </p>
            </div>
            <div className="relative flex items-center justify-center lg:order-first">
              <div className="mv-lattice aspect-square w-[min(100%,440px)] lg:w-[min(30vw,62vh)]">
                <VisionLattice />
              </div>
              <p className="label absolute bottom-0 left-0 hidden text-[10px] text-mute lg:block">Fig. 03B — Connectivity</p>
            </div>
          </div>
        </div>

        {/* ---------- Seam: the architectural line that joins both compositions (desktop) ---------- */}
        <div aria-hidden className="mv-seam pointer-events-none absolute inset-0 hidden">
          <span className="mv-seam-line absolute left-0 right-0 top-[56%] h-px origin-left bg-[linear-gradient(90deg,rgba(236,236,233,0.25)_0%,rgba(236,236,233,0.25)_var(--split),rgba(14,16,19,0.2)_var(--split))] [--split:calc(var(--m)*1%)]" />
          <span className="absolute top-0 h-full w-px bg-signal/60" style={{ left: "calc(var(--m) * 1%)" }} />
          <span className="absolute top-[56%] h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 bg-signal" style={{ left: "calc(var(--m) * 1%)" }} />
          <span className="label absolute top-[calc(56%+14px)] ml-3 text-[10px] text-signal" style={{ left: "calc(var(--m) * 1%)" }}>
            A → B
          </span>
        </div>
      </div>
    </section>
  );
}
