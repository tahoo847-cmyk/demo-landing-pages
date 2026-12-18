"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { SectionLabel, PrimaryButton, GhostButton } from "./ui";

export default function InfraCTA() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Ink plate grows in from an inset card, as elsewhere on the site.
      gsap.fromTo(".xc-bg", { clipPath: "inset(5% 3% 0% 3% round 44px 44px 0px 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: 0.6 } });
      // The structure assembles: an aperture opens, the form settles from a rotated, scaled state.
      gsap.fromTo(".xc-frame", { clipPath: "inset(30% 30% 30% 30% round 50%)" }, { clipPath: "inset(0% 0% 0% 0% round 0%)", ease: "power2.out", scrollTrigger: { trigger: ".xc-art", start: "top 90%", end: "center 55%", scrub: 0.7 } });
      gsap.fromTo(".xc-obj", { scale: 1.35, rotate: -8, y: 30 }, { scale: 1, rotate: 0, y: 0, ease: "power2.out", scrollTrigger: { trigger: ".xc-art", start: "top 90%", end: "center 50%", scrub: 0.8 } });
      gsap.fromTo(".xc-persp", { rotateY: -14, rotateX: 6 }, { rotateY: 12, rotateX: -4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 } });
      gsap.fromTo(".xc-draw", { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.08, ease: "power2.out", scrollTrigger: { trigger: ".xc-art", start: "top 75%", end: "center 45%", scrub: 0.7 } });
      gsap.fromTo(".xc-note", { opacity: 0, x: -10 }, { opacity: 1, x: 0, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".xc-art", start: "top 60%", end: "center 45%", scrub: 0.6 } });
      gsap.fromTo(".xc-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".xc-title", start: "top 90%", end: "top 50%", scrub: 0.7 } });
      gsap.fromTo(".xc-fade", { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".xc-sub", start: "top 95%", end: "top 70%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="next" ref={root} aria-labelledby="xc-title" className="relative isolate overflow-hidden pb-[14vh] pt-[16vh] text-paper">
      <div aria-hidden className="xc-bg absolute inset-0 -z-10 bg-ink" />
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 -z-10 opacity-[0.05] invert" />
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-white/15 pt-4">
          <SectionLabel>07 / Your next move</SectionLabel>
          <p className="label hidden text-white/45 sm:block">Start a conversation</p>
        </div>

        <div className="mt-12 grid items-center gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <h2 id="xc-title" className="xc-title text-[clamp(2.8rem,7vw,8.2rem)] font-medium leading-[0.92] tracking-[-0.058em]">
              <span className="ix-mask">
                <span className="xc-line">Your ambition. </span>
              </span>
              <span className="ix-mask">
                <span className="xc-line text-white/45">
                  The right <span className="text-signal">foundation.</span>
                </span>
              </span>
            </h2>
            <p className="xc-sub xc-fade mt-8 max-w-[40ch] text-[clamp(16px,1.3vw,20px)] leading-[1.5] text-white/75 md:mt-10">
              Let&apos;s explore the infrastructure requirements behind your next innovation.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <div className="xc-fade">
                <PrimaryButton href="/contact#inquiry" dark>
                  Discuss Your Infrastructure
                </PrimaryButton>
              </div>
              <div className="xc-fade">
                <GhostButton href="/about" dark>
                  Discover ZenG
                </GhostButton>
              </div>
            </div>
          </div>

          {/* Modular metallic structure (rendered still) with technical annotations */}
          <div className="xc-art relative lg:col-span-5" style={{ perspective: "1400px" }}>
            <div className="xc-persp relative mx-auto aspect-square w-full max-w-[560px]">
              <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                <circle className="xc-draw" pathLength={1} strokeDasharray="1" cx="50" cy="50" r="47" stroke="rgba(236,236,233,0.12)" strokeWidth="0.25" />
                <path className="xc-draw" pathLength={1} strokeDasharray="1" d="M50 0V100M0 50H100" stroke="rgba(236,236,233,0.08)" strokeWidth="0.25" />
                <path className="xc-draw" pathLength={1} strokeDasharray="1" d="M6 94H30M94 6V30" stroke="#ff5a1f" strokeWidth="0.4" />
              </svg>
              <div className="xc-frame absolute inset-[6%] overflow-hidden">
                <img
                  src="/images/infrastructure/structure.webp"
                  alt="Conceptual render of an interconnected modular metallic structure"
                  loading="lazy"
                  className="xc-obj h-full w-full object-contain"
                />
              </div>
              <span className="xc-note label absolute left-0 top-[8%] text-[9.5px] text-white/55">MOD — modular assembly</span>
              <span className="xc-note label absolute bottom-[8%] right-0 text-[9.5px] text-white/55">Fig. 07 — Rendered concept</span>
              <span aria-hidden className="ix-tick left-0 top-0 text-signal" />
              <span aria-hidden className="ix-tick bottom-0 right-0 text-signal" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
