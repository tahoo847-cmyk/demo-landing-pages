"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { SectionLabel, MaskLines, PrimaryButton, GhostButton } from "@/components/infrastructure/ui";

export default function ApproachCTA() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".ac-frame", { clipPath: "polygon(38% 0%, 62% 0%, 62% 100%, 38% 100%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", ease: "power3.inOut", scrollTrigger: { trigger: ".ac-frame", start: "top 90%", end: "top 30%", scrub: 0.7 } });
      gsap.fromTo(".ac-frame img", { scale: 1.3, yPercent: -6 }, { scale: 1.04, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".ac-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".ac-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ac-title", start: "top 90%", end: "top 55%", scrub: 0.7 } });
      gsap.fromTo(".ac-fade", { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".ac-copy", start: "top 92%", end: "top 65%", scrub: 0.6 } });
      gsap.fromTo(".ac-label", { opacity: 0, x: -14 }, { opacity: 1, x: 0, stagger: 0.12, ease: "none", scrollTrigger: { trigger: ".ac-frame", start: "top 60%", end: "top 30%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="next" ref={root} aria-labelledby="ac-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>06 / Start the conversation</SectionLabel>
          <p className="label hidden text-mute sm:block">ZenG · United States</p>
        </div>

        <div className="relative mt-12 md:mt-16">
          <div className="ac-frame relative aspect-[4/5] overflow-hidden bg-ink-2 sm:aspect-[16/10] lg:aspect-[21/9]">
            <img src={photoSrc("corridor", 2200, 1000)} alt={PHOTOS.corridor.alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(14,16,19,0.55)_0%,rgba(14,16,19,0)_60%)]" />
            <p className="ac-label label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">Fig. 07 — Converging perspective</p>
            <p className="ac-label label absolute bottom-4 right-4 bg-paper/85 px-2 py-1 text-[9.5px] text-ink/75">Illustrative photography</p>
          </div>
          <span aria-hidden className="ix-tick -left-[6px] -top-[6px] text-signal" />
          <span aria-hidden className="ix-tick -bottom-[6px] -right-[6px] text-signal" />
        </div>

        <div className="mt-12 grid gap-10 md:mt-16 lg:grid-cols-12 lg:gap-6">
          <h2 id="ac-title" className="ac-title text-[clamp(2.6rem,6.4vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.058em] lg:col-span-8">
            <MaskLines lines={["Every great system", "begins with a", <>conversation<span key="d" className="text-signal">.</span></>]} cls="ac-line" mutedFrom={2} />
          </h2>
          <div className="ac-copy lg:col-span-4 lg:self-end lg:pb-3">
            <p className="ac-fade max-w-[40ch] text-[clamp(15px,1.2vw,18.5px)] leading-[1.55] text-ink/75">
              Let&apos;s explore the requirements, possibilities, and infrastructure behind your next ambition.
            </p>
            <div className="ac-fade mt-8 flex flex-wrap items-center gap-3">
              <PrimaryButton href="/contact#inquiry">Discuss Your Project</PrimaryButton>
              <GhostButton href="/infrastructure">Explore Infrastructure</GhostButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
