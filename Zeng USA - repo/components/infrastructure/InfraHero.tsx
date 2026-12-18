"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel } from "./ui";

// Annotation points, in % of the rendered image.
const NOTES = [
  { x: 47, y: 33, n: "01", t: "Accelerated compute chassis", side: "left" },
  { x: 74, y: 50, n: "02", t: "Service access", side: "left" },
  { x: 79, y: 74, n: "03", t: "Front air intake", side: "left" },
] as const;

export default function InfraHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (reduce) return;

      gsap.set(".ih-line", { y: 0, yPercent: 112 });
      gsap.set(".ih-media", { clipPath: "inset(18% 22% 18% 22% round 28px)" });
      gsap.set(".ih-img", { scale: 1.18 });
      gsap.set(".ih-fade", { opacity: 0, y: 18 });
      gsap.set(".ih-note", { opacity: 0 });
      gsap.set(".ih-rule", { scaleX: 0, transformOrigin: "left center" });

      const stop = whenReady(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(".ih-line", { yPercent: 0, duration: 1.3, stagger: 0.11 }, 0.05)
          .to(".ih-media", { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "expo.inOut" }, 0.15)
          .to(".ih-img", { scale: 1, duration: 1.9, ease: "expo.out" }, 0.3)
          .to(".ih-rule", { scaleX: 1, duration: 1.2, stagger: 0.08 }, 0.6)
          .to(".ih-fade", { opacity: 1, y: 0, duration: 1, stagger: 0.07 }, 0.75)
          .to(".ih-note", { opacity: 1, duration: 0.8, stagger: 0.12, ease: "power2.out" }, 1.25);
      });

      // Scroll: a controlled orbit — the server turns in perspective, pushes in, and the type lifts away.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(
          ".ih-tilt",
          { rotateY: -9, rotateX: 4, scale: 1 },
          {
            rotateY: 10,
            rotateX: -3,
            scale: 1.22,
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.8 },
          }
        );
        gsap.to(".ih-head", {
          yPercent: -38,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        gsap.to(".ih-notes", {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "15% top", end: "45% top", scrub: 0.6 },
        });
      });
      mm.add("(max-width: 767px)", () => {
        gsap.to(".ih-tilt", { yPercent: 10, scale: 1.08, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
      });

      return () => {
        stop();
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} aria-labelledby="ih-title" className="relative isolate min-h-[100svh] overflow-hidden pb-14 pt-[104px] md:pt-[120px]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />

      <div className="relative mx-auto flex min-h-[calc(100svh-160px)] max-w-[1680px] flex-col px-5 md:px-10">
        <div className="ih-fade flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>Infrastructure / The next generation</SectionLabel>
          <p className="label hidden text-mute sm:block">Conceptual model · Not a ZenG facility</p>
        </div>

        {/* Oversized headline behind the hardware */}
        <h1
          id="ih-title"
          className="ih-head relative z-0 mt-8 text-[clamp(3.1rem,10.4vw,12.5rem)] font-medium leading-[0.88] tracking-[-0.062em] md:mt-10"
        >
          <span className="ix-mask">
            <span className="ih-line">The architecture </span>
          </span>
          <span className="ix-mask">
            <span className="ih-line text-mute md:pl-[18%]">
              of intelligence<span className="text-signal">.</span>
            </span>
          </span>
        </h1>

        {/* Hardware stage */}
        <div className="ix-stage pointer-events-none relative z-10 -mt-[6vw] md:-mt-[9.5vw] md:ml-auto md:w-[78%] lg:w-[70%]">
          <div className="ih-tilt relative">
            <div className="ih-media relative aspect-[1800/1100]">
              <div className="ih-img ih-feather absolute inset-0">
                <Image
                  src="/images/infrastructure/server-hero.webp"
                  alt="Conceptual render of a precision-engineered 4U accelerated computing server"
                  fill
                  preload
                  sizes="(min-width: 1024px) 70vw, (min-width: 768px) 78vw, 100vw"
                  className="object-contain"
                />
              </div>
            </div>
            <div className="ih-notes absolute inset-0 hidden md:block">
              {NOTES.map((n) => (
                <div key={n.n} className="ih-note absolute" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
                  <span className="ix-pin left-0 top-0" />
                  <span
                    className={`absolute top-0 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap ${
                      n.side === "left" ? "right-3 flex-row-reverse" : "left-3"
                    }`}
                  >
                    <span className="h-px w-10 bg-ink/40" />
                    <span className="label bg-paper/75 px-1.5 py-0.5 text-[10px] text-ink/75 backdrop-blur-sm">
                      {n.n} — {n.t}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Supporting copy + CTA */}
        <div className="relative z-20 mt-8 grid gap-8 md:-mt-[13vw] md:max-w-[40%] lg:-mt-[11vw] lg:max-w-[34%]">
          <span aria-hidden className="ih-rule block h-px origin-left bg-line" />
          <p className="ih-fade text-[clamp(15px,1.2vw,18.5px)] leading-[1.55] text-ink/75">
            Advanced computing begins with the right foundation. ZenG is focused on developing scalable AI infrastructure
            that brings together computing power, intelligent engineering, energy, and connectivity.
          </p>
          <div className="ih-fade flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => scrollToTarget("#ecosystem")}
              className="group relative inline-flex h-14 items-center gap-4 overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper"
            >
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
              <span className="roll relative">
                <span>Explore Our Infrastructure</span>
                <span aria-hidden>Explore Our Infrastructure</span>
              </span>
              <span className="relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5">
                  <path d="M7 1v12M1.5 7.5 7 13l5.5-5.5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </span>
            </button>
            <span className="label text-[10px] text-mute">Scroll · 08 sections</span>
          </div>
        </div>

        <div aria-hidden className="ih-fade mt-auto hidden items-end justify-between pt-10 md:flex">
          <span className="label text-[10px] text-mute">Fig. 01 — Conceptual accelerated server, rendered</span>
          <span className="label text-[10px] text-mute">Compute · Power · Cooling · Network</span>
        </div>
      </div>
    </section>
  );
}
