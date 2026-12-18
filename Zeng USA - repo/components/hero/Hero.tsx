"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";
import { whenReady } from "@/lib/anim";
import { ArrowUpRight } from "@/components/Nav";
import TileGrid from "./TileGrid";
import { DESKTOP, MOBILE, buildRound, shapeStyle, type ShapeKey, type TileSpec } from "./tiles";

const LINES = ["Building the Infrastructure", "Behind Tomorrow’s", "Intelligence."];
const CORNER_LABELS = { tl: "Compute", tr: "Power", bl: "Cooling", br: "Network" };

// Squares win most draws so the grid still reads as a grid.
const MORPH_POOL: ShapeKey[] = ["sq", "sq", "sq", "sq", "circle", "arch", "archB", "qtl", "qbr", "triTR", "triBL", "diamond"];

function choreograph(grid: HTMLElement, layout: TileSpec[][]) {
  const tiles = new Map<number, HTMLElement>();
  grid.querySelectorAll<HTMLElement>(".tile").forEach((el) => tiles.set(Number(el.dataset.id), el));
  const shapes = Array.from(grid.querySelectorAll<HTMLElement>(".tile-shape"));

  const STEP = 1.15;
  const DUR = 0.75;
  const tl = gsap.timeline({ repeat: -1, delay: 2.4 });
  let t = 0;
  let morphSeed = 11;
  const rand = () => ((morphSeed = (morphSeed * 16807) % 2147483647) - 1) / 2147483646;

  for (let round = 0; round < 4; round++) {
    const { out, back } = buildRound(layout, 97 + round * 31);
    [...out, ...back].forEach((step) => {
      step.forEach((m) => {
        const el = tiles.get(m.id);
        if (el) tl.to(el, { "--col": m.col, "--row": m.row, duration: DUR, ease: "power3.inOut" }, t);
      });
      // Two shapes change form on every step.
      for (let k = 0; k < 2 && shapes.length; k++) {
        const el = shapes[Math.floor(rand() * shapes.length)];
        const next = MORPH_POOL[Math.floor(rand() * MORPH_POOL.length)];
        tl.to(el, { ...shapeStyle(next), duration: DUR, ease: "power2.inOut" }, t);
      }
      t += STEP;
    });
    // Between rounds the set packs in toward the centre and breathes out.
    tl.to(grid, { "--pack": 1, duration: 0.9, ease: "power2.inOut" }, t).to(
      grid,
      { "--pack": 0, duration: 1.1, ease: "power2.inOut" },
      t + 1.1
    );
    t += 2.6;
  }
  return tl;
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set("[data-intro]", { opacity: 1 });
        return;
      }

      /* ---------- Entrance (plays once the loader hands off) ---------- */
      const stopIntro = whenReady(() => gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .set("[data-intro]", { opacity: 1 })
        .fromTo(".hero-line-inner", { yPercent: 110 }, { yPercent: 0, duration: 1.4, stagger: 0.08 }, 0.15)
        .fromTo(".hero-side > *", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.6)
        .fromTo(".band-h", { scaleX: 0 }, { scaleX: 1, duration: 1.4, stagger: 0.1, ease: "power3.inOut" }, 0.3)
        .fromTo(".band-v", { scaleY: 0 }, { scaleY: 1, duration: 1.2, stagger: 0.05, ease: "power3.inOut" }, 0.5)
        .fromTo(".band-dot", { scale: 0 }, { scale: 1, duration: 0.6, stagger: 0.05, ease: "back.out(3)" }, 1.1)
        .fromTo(".band-label", { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.05 }, 1.2));

      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const grid = root.current!.querySelector<HTMLElement>(
          `.tile-grid[data-variant="${desktop ? "desktop" : "mobile"}"]`
        )!;
        const layout = desktop ? DESKTOP : MOBILE;

        let loop: gsap.core.Timeline | null = null;
        const stopTiles = whenReady(() => {
        gsap.fromTo(
          grid.querySelectorAll(".tile-face"),
          { scale: 0 },
          {
            scale: 1,
            duration: 0.9,
            ease: "back.out(1.6)",
            stagger: { each: 0.035, grid: [layout.length, layout[0].length], from: "center" },
            delay: 0.7,
          }
        );

        loop = choreograph(grid, layout);
        });

        /* Tiles near the cursor shrink a little */
        let onMove: ((e: PointerEvent) => void) | null = null;
        let onLeave: (() => void) | null = null;
        if (desktop && window.matchMedia("(pointer: fine)").matches) {
          const tiles = Array.from(grid.querySelectorAll<HTMLElement>(".tile:not(.hero-spot)"));
          const setters = tiles.map((el) => gsap.quickTo(el, "--hs", { duration: 0.5, ease: "power3.out" }));
          onMove = (e) => {
            tiles.forEach((el, i) => {
              const r = el.getBoundingClientRect();
              const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
              setters[i](1 - 0.14 * Math.max(0, 1 - d / (r.width * 2.2)));
            });
          };
          onLeave = () => setters.forEach((s) => s(1));
          grid.addEventListener("pointermove", onMove);
          grid.addEventListener("pointerleave", onLeave);
        }

        // Pause the loop while the hero is off-screen.
        const vis = new IntersectionObserver(([en]) => (en.isIntersecting ? loop?.resume() : loop?.pause()));
        vis.observe(grid);

        return () => {
          vis.disconnect();
          stopTiles();
          loop?.kill();
          if (onMove) grid.removeEventListener("pointermove", onMove);
          if (onLeave) grid.removeEventListener("pointerleave", onLeave);
        };
      });

      return () => {
        stopIntro();
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} aria-labelledby="hero-title" className="relative pt-[100px] md:pt-[124px]">
      {/* ---------- Copy row ---------- */}
      <div className="mx-auto grid max-w-[1680px] gap-7 px-5 md:gap-8 md:px-10 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h1
          id="hero-title"
          className="text-[clamp(2.45rem,6.4vw,6rem)] lg:text-[clamp(2.45rem,5.3vw,6rem)] font-medium leading-[0.95] tracking-[-0.048em] lg:col-span-8"
        >
          {LINES.map((l, i) => (
            <span key={i} className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
              <span className={`hero-line-inner block ${i === 2 ? "text-ink/45" : ""}`} data-intro>
                {l}
              </span>
            </span>
          ))}
        </h1>

        <div className="hero-side flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:col-span-4 lg:col-start-9 lg:flex-col lg:items-start lg:pb-2">
          <p
            className="max-w-[38ch] text-[15.5px] leading-[1.45] text-ink/80 md:text-[clamp(15px,1.15vw,18px)]"
            data-intro
          >
            Developing scalable AI data center and advanced computing infrastructure for the next generation of
            intelligent enterprises.
          </p>
          <div className="flex flex-wrap items-center gap-2" data-intro>
            <a
              href="#infrastructure"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#infrastructure");
              }}
              className="group relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full bg-ink pl-5 pr-1.5 text-[14px] font-medium text-paper"
            >
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
              />
              <span className="roll relative">
                <span>Explore Our Infrastructure</span>
                <span aria-hidden>Explore Our Infrastructure</span>
              </span>
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
              </span>
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#contact");
              }}
              className="group inline-flex h-12 items-center rounded-full border border-ink/20 px-5 text-[14px] font-medium transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper"
            >
              <span className="roll">
                <span>Discuss Your Project</span>
                <span aria-hidden>Discuss Your Project</span>
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* ---------- Modular grid band ---------- */}
      <div className="hero-band relative mt-9 [--gut:16px] md:mt-12 md:[--gut:clamp(40px,9vw,160px)]">
        <span aria-hidden className="band-h absolute inset-x-0 top-0 h-px origin-left bg-line" />
        <div className="px-[var(--gut)]">
          <div className="relative">
            <span aria-hidden className="band-v absolute bottom-0 left-0 top-0 hidden w-px origin-top bg-line md:block" />
            <span aria-hidden className="band-v absolute bottom-0 right-0 top-0 hidden w-px origin-top bg-line md:block" />

            <div className="h-5 md:h-[clamp(40px,4.6vw,76px)]" />

            <div className="relative">
              <span
                aria-hidden
                className="band-h absolute -left-[var(--gut)] -right-[var(--gut)] top-0 h-px origin-left bg-line"
              />
              <span
                aria-hidden
                className="band-h absolute -left-[var(--gut)] -right-[var(--gut)] bottom-0 h-px origin-right bg-line"
              />
              <Corner pos="tl" label={CORNER_LABELS.tl} />
              <Corner pos="tr" label={CORNER_LABELS.tr} />
              <Corner pos="bl" label={CORNER_LABELS.bl} />
              <Corner pos="br" label={CORNER_LABELS.br} />

              <TileGrid layout={DESKTOP} variant="desktop" className="hidden md:grid" />
              <TileGrid layout={MOBILE} variant="mobile" className="grid md:hidden" />
            </div>

            <div aria-hidden className="fine-grid h-10 md:h-[clamp(44px,4.4vw,72px)]" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Corner({ pos, label }: { pos: "tl" | "tr" | "bl" | "br"; label: string }) {
  const top = pos[0] === "t";
  const left = pos[1] === "l";
  return (
    <span aria-hidden className={`absolute hidden md:block ${top ? "top-0" : "bottom-0"} ${left ? "left-0" : "right-0"}`}>
      <span className="band-dot absolute block h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 bg-ink" />
      <span
        className={`band-label label absolute hidden whitespace-nowrap lg:block text-[10.5px] text-ink ${
          left ? "right-[10px] text-right" : "left-[10px]"
        } ${top ? "-top-[20px]" : "top-[8px]"}`}
      >
        {label}
      </span>
    </span>
  );
}
