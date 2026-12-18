"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel } from "@/components/infrastructure/ui";

const PANELS: { n: string; t: string; p: PhotoKey; note: string }[] = [
  { n: "01", t: "Intelligence", p: "glow", note: "AI · GPU computing" },
  { n: "02", t: "Enterprise", p: "city", note: "Technology-driven growth" },
  { n: "03", t: "Infrastructure", p: "hall", note: "Scalable environments" },
];

export default function IndustriesHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.set(".ih3-line", { y: 0, yPercent: 112 });
      gsap.set(".ih3-fade", { opacity: 0, y: 14 });
      gsap.set(".ih3-panel", { yPercent: (i: number) => [26, 42, 32][i], clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(".ih3-img", { scale: 1.18 });
      const stop = whenReady(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(".ih3-label", { opacity: 1, y: 0, duration: 0.9 }, 0)
          .to(".ih3-line", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.15)
          .to(".ih3-panel", { yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, stagger: 0.12, ease: "expo.inOut" }, 0.5)
          .to(".ih3-fade:not(.ih3-label)", { opacity: 1, y: 0, duration: 1, stagger: 0.06 }, 1.5);
      });
      // Scroll: the central panel widens while the outer panels compress.
      gsap
        .timeline({ scrollTrigger: { trigger: ".ih3-panels", start: "top 75%", end: "bottom 15%", scrub: 0.7 } })
        .to(".ih3-panel-0, .ih3-panel-2", { flexGrow: 0.55, ease: "none" }, 0)
        .to(".ih3-panel-1", { flexGrow: 2.6, ease: "none" }, 0)
        .to(".ih3-img", { scale: 1.02, ease: "none" }, 0);
      return () => stop();
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} aria-labelledby="ih3-title" className="relative isolate overflow-hidden pb-[10vh] pt-[104px] md:pt-[120px]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ih3-fade ih3-label flex items-center justify-between gap-4 border-t border-line pt-4">
          <SectionLabel>Industries / Beyond industry boundaries</SectionLabel>
          <p className="label hidden text-mute sm:block">United States / Industry solutions</p>
        </div>

        <h1 id="ih3-title" className="mt-10 text-[clamp(2.9rem,8.4vw,10.4rem)] font-medium leading-[0.9] tracking-[-0.06em] md:mt-14">
          <span className="ix-mask">
            <span className="ih3-line">Different industries. </span>
          </span>
          <span className="ix-mask">
            <span className="ih3-line text-mute">
              One intelligent future<span className="text-signal">.</span>
            </span>
          </span>
        </h1>

        <div className="ih3-panels mt-10 flex h-[56vh] min-h-[340px] gap-2 md:mt-14 md:h-[66vh] md:gap-3">
          {PANELS.map((p, i) => (
            <figure key={p.n} className={`ih3-panel ih3-panel-${i} relative min-w-0 overflow-hidden bg-ink-2 ${i === 1 ? "md:mt-[5vh]" : ""}`} style={{ flex: "1 1 0%" }}>
              <img src={photoSrc(p.p, 1300, 1600)} alt={PHOTOS[p.p].alt} fetchPriority={i === 1 ? "high" : "auto"} className="ih3-img ind-photo h-full w-full object-cover" />
              <figcaption className="ih3-fade absolute inset-x-2 bottom-2 flex flex-wrap items-end justify-between gap-2 md:inset-x-4 md:bottom-4">
                <span className="bg-paper px-2 py-1">
                  <span className="font-mono text-[10px] text-signal">{p.n}</span> <span className="label text-[9.5px] text-ink">{p.t}</span>
                </span>
                <span className="label hidden bg-ink/60 px-2 py-1 text-[9.5px] text-white/80 lg:block">{p.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
          <p className="ih3-fade label text-[10px] text-mute lg:col-span-3">Fig. 01–03 — Illustrative photography</p>
          <p className="ih3-fade text-[clamp(15px,1.25vw,19px)] leading-[1.55] text-ink/75 lg:col-span-5 lg:col-start-5">
            From emerging AI companies to established enterprises, the future of technology depends on advanced computing
            infrastructure. ZenG is focused on the evolving requirements of industries shaping America&apos;s intelligent future.
          </p>
          <div className="ih3-fade lg:col-span-3 lg:col-start-10 lg:justify-self-end">
            <button
              type="button"
              onClick={() => scrollToTarget("#perspective")}
              className="ind-focus group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper"
            >
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
              <span className="roll relative whitespace-nowrap">
                <span>Explore Industries</span>
                <span aria-hidden>Explore Industries</span>
              </span>
              <span className="relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                  <path d="M7 1v12M1.5 7.5 7 13l5.5-5.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
