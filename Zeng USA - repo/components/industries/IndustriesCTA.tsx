"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { MaskLines, PrimaryButton, GhostButton } from "@/components/infrastructure/ui";
import { Head, revealHead } from "./parts";

export default function IndustriesCTA() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".ic-frame", { clipPath: "polygon(0% 42%, 100% 58%, 100% 58%, 0% 42%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", ease: "power3.inOut", scrollTrigger: { trigger: ".ic-frame", start: "top 90%", end: "top 25%", scrub: 0.7 } });
      gsap.fromTo(".ic-frame img", { yPercent: -8, scale: 1.25 }, { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ic-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".ic-rule", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".ic-rule", start: "top 95%", end: "top 65%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="next" ref={root} aria-labelledby="ic-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="07 / The next opportunity" meta="United States / Industry infrastructure" />
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="ic-title" className="text-[clamp(2.8rem,7.6vw,9.2rem)] font-medium leading-[0.9] tracking-[-0.06em] lg:col-span-9">
            <MaskLines lines={["Your industry.", <>Your next frontier<span key="d" className="text-signal">.</span></>]} cls="ind-line" />
          </h2>
        </div>

        <div className="relative mt-12 md:mt-16">
          <figure className="ic-frame relative aspect-[4/3] overflow-hidden bg-ink-2 md:aspect-[21/8]">
            <img src={photoSrc("aerial", 2200, 840)} alt={PHOTOS.aerial.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
            <figcaption className="label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">Fig. 07 — Illustrative photography</figcaption>
          </figure>
          <span aria-hidden className="ix-tick -left-[6px] -top-[6px] text-signal" />
          <span aria-hidden className="ix-tick -bottom-[6px] -right-[6px] text-signal" />
        </div>

        <span aria-hidden className="ic-rule mt-12 block h-px origin-left bg-ink/25 md:mt-16" />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-6">
          <p className="ind-fade text-[clamp(1.25rem,1.8vw,1.9rem)] font-medium leading-[1.2] tracking-[-0.025em] lg:col-span-5">
            Let&apos;s explore the computing infrastructure behind your organization&apos;s next chapter.
          </p>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="ind-fade text-[15.5px] leading-[1.6] text-ink/70">
              Whether your focus is artificial intelligence, enterprise technology, cloud computing, or advanced research, start a
              conversation about your infrastructure requirements and future ambitions.
            </p>
            <div className="ind-fade mt-8 flex flex-wrap items-center gap-3">
              <PrimaryButton href="/contact#inquiry">Discuss Your Requirements</PrimaryButton>
              <GhostButton href="/infrastructure">Explore Infrastructure</GhostButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
