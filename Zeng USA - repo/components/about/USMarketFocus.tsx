"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { DOTS, MAP_H, MAP_W, NATION_PATH, STATES_PATH } from "./usMapData";

/* ---------- Dot field (canvas): assembles with scroll, carries slow energy waves ---------- */
const N = DOTS.length / 2;
const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const META = Array.from({ length: N }, (_, i) => {
  const x = DOTS[i * 2];
  const y = DOTS[i * 2 + 1];
  const a = hash(i) * Math.PI * 2;
  const r = 24 + hash(i + 7) * 46;
  return { x, y, delay: 0.55 * (x / MAP_W) + 0.3 * hash(i + 3), dx: Math.cos(a) * r, dy: Math.sin(a) * r };
});
// Paper-grey → signal orange, 9 steps.
const PALETTE = Array.from({ length: 9 }, (_, k) => {
  const t = k / 8;
  const c = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgba(${c(236, 255)},${c(236, 90)},${c(233, 31)},${(0.3 + 0.55 * t).toFixed(2)})`;
});

function useDotField(canvasRef: React.RefObject<HTMLCanvasElement | null>, progress: { p: number }) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let scale = 1;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      scale = w / MAP_W;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const p = reduce ? 1 : progress.p;
      ctx.clearRect(0, 0, w, h);
      const sq = Math.max(1.3, 2.5 * scale);
      const half = sq / 2;
      const t = time / 1000;
      const wavesOn = !reduce && p > 0.6;
      const wAmp = wavesOn ? Math.min(1, (p - 0.6) / 0.4) : 0;
      // Three soft fronts travel west → east on a slight diagonal.
      const fronts = [0, 1, 2].map((k) => (((t * 0.075 + k / 3) % 1) * 1.5 - 0.25) * (MAP_W + 300));
      let last = "";
      for (let i = 0; i < N; i++) {
        const m = META[i];
        const local = Math.min(1, Math.max(0, (p * 1.7 - m.delay) / 0.6));
        if (local <= 0) continue;
        const e = 1 - Math.pow(1 - local, 3);
        let lit = 0;
        if (wAmp) {
          const u = m.x + m.y * 0.45;
          for (let k = 0; k < 3; k++) {
            const dd = (u - fronts[k]) / 46;
            const v = Math.exp(-dd * dd);
            if (v > lit) lit = v;
          }
          lit *= wAmp;
        }
        const col = PALETTE[Math.min(8, Math.round(lit * 8))];
        if (col !== last) {
          ctx.fillStyle = col;
          last = col;
        }
        ctx.globalAlpha = e;
        const x = (m.x + m.dx * (1 - e)) * scale;
        const y = (m.y + m.dy * (1 - e)) * scale;
        ctx.fillRect(x - half, y - half, sq, sq);
      }
      ctx.globalAlpha = 1;
    };

    size();
    draw(0);

    let raf = 0;
    let visible = false;
    const loop = (time: number) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(canvas);

    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [canvasRef, progress]);
}

export default function USMarketFocus() {
  const root = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progress = useRef({ p: 0 }).current;
  useDotField(canvasRef, progress);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        progress.p = 1;
        return;
      }
      const section = root.current!;

      // Ink plate grows in from an inset card (as on the homepage), and eases back out at the end.
      gsap.fromTo(
        ".us-bg",
        { clipPath: "inset(6% 3% 0% 3% round 44px 44px 0px 0px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)",
          ease: "none",
          scrollTrigger: { trigger: section, start: "top bottom", end: "top 15%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".us-bg-out",
        { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)" },
        {
          clipPath: "inset(0% 3% 6% 3% round 0px 0px 44px 44px)",
          ease: "none",
          scrollTrigger: { trigger: section, start: "bottom 85%", end: "bottom top", scrub: 0.6 },
        }
      );

      // 1. Headline
      gsap.fromTo(
        ".us-line",
        { yPercent: 112 },
        { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".us-title", start: "top 88%", end: "top 50%", scrub: 0.7 } }
      );
      // 2. Map assembles from the dot pattern; contours draw
      gsap.to(progress, {
        p: 1,
        ease: "none",
        scrollTrigger: { trigger: ".us-map", start: "top 88%", end: "center 52%", scrub: 0.8 },
      });
      gsap.fromTo(
        ".us-contour",
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".us-map", start: "top 60%", end: "center 40%", scrub: 0.8 } }
      );
      gsap.fromTo(
        ".us-grid-line",
        { opacity: 0 },
        { opacity: 1, stagger: 0.02, ease: "none", scrollTrigger: { trigger: ".us-map", start: "top 90%", end: "top 50%", scrub: 0.6 } }
      );
      // 4. Supporting content + labels
      gsap.fromTo(
        ".us-fade",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".us-copy", start: "top 85%", end: "top 50%", scrub: 0.6 } }
      );
      gsap.fromTo(
        ".us-meta > *",
        { opacity: 0 },
        { opacity: 1, stagger: 0.06, ease: "none", scrollTrigger: { trigger: ".us-meta", start: "top 95%", end: "top 75%", scrub: 0.6 } }
      );
    },
    { scope: root }
  );

  const cols = 10;
  const rows = 6;

  return (
    <section id="about-focus" ref={root} aria-labelledby="us-title" className="relative isolate pb-[14vh] pt-[16vh] text-paper">
      <div aria-hidden className="us-bg-out absolute inset-0 -z-10">
        <div className="us-bg absolute inset-0 bg-ink" />
      </div>

      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> 05 / Geographic focus
          </p>
          <p className="label hidden text-white/50 sm:block">United States / National market focus</p>
        </div>

        <div className="us-copy mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2
            id="us-title"
            className="us-title text-[clamp(2.6rem,6.4vw,7rem)] font-medium leading-[0.93] tracking-[-0.054em] lg:col-span-7"
          >
            <span className="ab-mask">
              <span className="us-line">American focus. </span>
            </span>
            <span className="ab-mask">
              <span className="us-line text-white/45">
                Forward <span className="text-signal">ambition.</span>
              </span>
            </span>
          </h2>
          <div className="flex flex-col gap-5 lg:col-span-4 lg:col-start-9 lg:pb-2">
            <p className="us-fade max-w-[44ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-white/75">
              With a dedicated focus on the United States, ZenG aims to address the infrastructure requirements of
              artificial intelligence companies, technology enterprises, cloud providers, and research organizations
              across the country.
            </p>
            <p className="us-fade max-w-[44ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-white/75">
              Our ambition is to contribute to a stronger, more scalable computing ecosystem for America&apos;s
              technology-driven future.
            </p>
          </div>
        </div>

        {/* ---------- Map ---------- */}
        <figure className="mx-auto mt-14 max-w-[1320px] md:mt-20">
          <div className="us-map relative border border-white/12 px-[3%] py-[4%]">
            {/* Technical grid */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {Array.from({ length: cols - 1 }).map((_, i) => (
                <span key={`v${i}`} className="us-grid-line absolute bottom-0 top-0 w-px bg-white/[0.06]" style={{ left: `${((i + 1) / cols) * 100}%` }} />
              ))}
              {Array.from({ length: rows - 1 }).map((_, i) => (
                <span key={`h${i}`} className="us-grid-line absolute left-0 right-0 h-px bg-white/[0.06]" style={{ top: `${((i + 1) / rows) * 100}%` }} />
              ))}
              {Array.from({ length: cols }).map((_, i) => (
                <span key={`c${i}`} className="label absolute top-2 hidden -translate-x-1/2 text-[9px] text-white/30 md:block" style={{ left: `${((i + 0.5) / cols) * 100}%` }}>
                  {String.fromCharCode(65 + i)}
                </span>
              ))}
              {Array.from({ length: rows }).map((_, i) => (
                <span key={`r${i}`} className="label absolute left-2 hidden -translate-y-1/2 text-[9px] text-white/30 md:block" style={{ top: `${((i + 0.5) / rows) * 100}%` }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              ))}
              <span className="ab-tick -left-[6px] -top-[6px] text-signal" />
              <span className="ab-tick -right-[6px] -top-[6px] text-signal" />
              <span className="ab-tick -bottom-[6px] -left-[6px] text-signal" />
              <span className="ab-tick -bottom-[6px] -right-[6px] text-signal" />
            </div>

            <div className="relative" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
              <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                className="absolute inset-0 h-full w-full"
                role="img"
                aria-label="Map of the United States, including Alaska and Hawaii, drawn as a technical dot pattern"
              >
                <path className="us-contour" d={STATES_PATH} pathLength={1} strokeDasharray="1" fill="none" stroke="rgba(236,236,233,0.13)" strokeWidth="0.6" />
                <path className="us-contour" d={NATION_PATH} pathLength={1} strokeDasharray="1" fill="none" stroke="rgba(236,236,233,0.55)" strokeWidth="0.9" />
              </svg>
            </div>
          </div>
          <figcaption className="us-meta mt-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <span className="label text-[10px] text-white/50">Fig. 05 — United States, Albers equal-area · Alaska &amp; Hawaii inset, not to scale</span>
            <span className="label text-[10px] text-white/35">Boundaries: U.S. Census Bureau · No facilities depicted</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
