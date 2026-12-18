"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel } from "@/components/infrastructure/ui";

const STRIPS = 7;
// Each strip enters from its own offset, then settles into one image.
const OFFSETS = [-34, 22, -14, 40, -26, 12, -40];

export default function ApproachHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.set(".ah2-line", { y: 0, yPercent: 112 });
      gsap.set(".ah2-fade", { opacity: 0, y: 16 });
      gsap.set(".ah2-strip", { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(".ah2-strip", { yPercent: (i: number) => OFFSETS[i] });
      gsap.set(".ah2-rule", { scaleX: 0, transformOrigin: "left center" });

      const stop = whenReady(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(".ah2-label", { opacity: 1, y: 0, duration: 0.9 }, 0)
          .to(".ah2-line", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.15)
          .to(".ah2-strip", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, stagger: { each: 0.06, from: "center" }, ease: "expo.inOut" }, 0.45)
          .to(".ah2-strip", { yPercent: 0, duration: 1.5, stagger: { each: 0.05, from: "center" }, ease: "expo.inOut" }, 0.9)
          .to(".ah2-gap", { gap: 0, duration: 1.1, ease: "expo.inOut" }, 1.6)
          .to(".ah2-rule", { scaleX: 1, duration: 1.2 }, 1.4)
          .to(".ah2-fade:not(.ah2-label)", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 1.7);
      });

      gsap.to(".ah2-img-wrap", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".ah2-img-wrap", start: "top 60%", end: "bottom top", scrub: true } });
      gsap.to(".ah2-head", { yPercent: -20, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      return () => stop();
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} aria-labelledby="ah2-title" className="relative isolate overflow-hidden pb-[10vh] pt-[104px] md:pt-[120px]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]" />
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ah2-fade ah2-label flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>Our approach / Precision at every stage</SectionLabel>
          <p className="label hidden text-mute sm:block">ZenG · Proposed methodology</p>
        </div>

        <div className="ah2-head mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h1 id="ah2-title" className="text-[clamp(3.1rem,9.6vw,11.6rem)] font-medium leading-[0.88] tracking-[-0.062em] lg:col-span-9">
            <span className="ix-mask">
              <span className="ah2-line">From ambition </span>
            </span>
            <span className="ix-mask">
              <span className="ah2-line pl-[12%] text-mute">
                to architecture<span className="text-signal">.</span>
              </span>
            </span>
          </h1>
          <div className="lg:col-span-3 lg:pb-4">
            <p className="ah2-fade label text-[10px] text-mute">Strategy / Engineering / Execution</p>
            <span aria-hidden className="ah2-rule mt-3 block h-px bg-ink/25" />
          </div>
        </div>

        {/* Image assembled from strips */}
        <div className="relative mt-10 md:mt-14">
          <div className="ah2-img-wrap relative">
            <div className="ah2-gap grid aspect-[16/10] gap-[6px] md:aspect-[21/8]" style={{ gridTemplateColumns: `repeat(${STRIPS}, minmax(0, 1fr))` }}>
              {Array.from({ length: STRIPS }).map((_, k) => (
                <div key={k} className="ah2-strip oa-strip bg-ink-2">
                  <img
                    src={photoSrc("tower", 2200, 900)}
                    alt={k === 0 ? PHOTOS.tower.alt : ""}
                    aria-hidden={k !== 0}
                    className="oa-photo"
                    style={{ width: `${STRIPS * 100}%`, left: `-${k * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
          <span aria-hidden className="ix-tick -left-[6px] -top-[6px] text-signal" />
          <span aria-hidden className="ix-tick -right-[6px] -bottom-[6px] text-signal" />
          <p className="ah2-fade label absolute right-3 top-3 hidden bg-paper/80 px-2 py-1 text-[9.5px] text-ink/70 md:block">Fig. 01 — Illustrative architecture</p>
        </div>

        <div className="mt-10 grid gap-8 md:mt-12 lg:grid-cols-12 lg:gap-6">
          <p className="ah2-fade text-[clamp(15px,1.25vw,19px)] leading-[1.55] text-ink/75 lg:col-span-5 lg:col-start-6">
            Every intelligent infrastructure begins with a clear vision. Our approach brings together thoughtful planning,
            technical precision, and a forward-looking engineering mindset.
          </p>
          <div className="ah2-fade lg:col-span-2 lg:col-start-11 lg:justify-self-end">
            <button
              type="button"
              onClick={() => scrollToTarget("#philosophy")}
              className="oa-focus group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper"
            >
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
              <span className="roll relative whitespace-nowrap">
                <span>Explore Our Approach</span>
                <span aria-hidden>Explore Our Approach</span>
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
