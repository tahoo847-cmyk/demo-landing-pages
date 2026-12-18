"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { SectionLabel } from "@/components/infrastructure/ui";
import ScrollButton from "./ScrollButton";

export default function ContactHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.set(".ch-line", { y: 0, yPercent: 112 });
      gsap.set(".ch-fade", { opacity: 0, y: 14 });
      gsap.set(".ch-frame", { clipPath: "polygon(0% 50%, 100% 50%, 100% 50%, 0% 50%)" });
      gsap.set(".ch-rule", { scaleX: 0 });
      const stop = whenReady(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(".ch-label", { opacity: 1, y: 0, duration: 0.9 }, 0)
          .to(".ch-line", { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.15)
          .to(".ch-frame", { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1.5, ease: "expo.inOut" }, 0.55)
          .to(".ch-rule", { scaleX: 1, duration: 1.2, stagger: 0.1 }, 0.9)
          .to(".ch-fade:not(.ch-label)", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 1.2);
      });
      gsap.fromTo(".ch-frame img", { yPercent: -6, scale: 1.12 }, { yPercent: 8, scale: 1.04, ease: "none", scrollTrigger: { trigger: ".ch-frame", start: "top 80%", end: "bottom top", scrub: true } });
      return () => stop();
    },
    { scope: root }
  );

  return (
    <section id="top" ref={root} aria-labelledby="ch-title" className="relative isolate overflow-hidden pb-[10vh] pt-[104px] md:pt-[120px]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 -z-10 opacity-60 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ch-fade ch-label relative flex items-center justify-between gap-4 pt-4">
          <span aria-hidden className="ch-rule absolute left-0 right-0 top-0 h-px origin-left bg-line" />
          <SectionLabel>Contact / Start the conversation</SectionLabel>
          <p className="label hidden text-mute sm:block">United States / AI infrastructure</p>
        </div>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h1 id="ch-title" className="text-[clamp(2.9rem,8vw,9.6rem)] font-medium leading-[0.9] tracking-[-0.06em] lg:col-span-8">
            <span className="ix-mask">
              <span className="ch-line">The next frontier </span>
            </span>
            <span className="ix-mask">
              <span className="ch-line text-mute">
                starts here<span className="text-signal">.</span>
              </span>
            </span>
          </h1>
          <div className="lg:col-span-4 lg:pb-3">
            <p className="ch-fade max-w-[42ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
              Every transformative infrastructure begins with a conversation. Let&apos;s explore the computing requirements,
              technical possibilities, and ambitions behind your next project.
            </p>
            <div className="ch-fade mt-8">
              <ScrollButton target="#inquiry">Start a Conversation</ScrollButton>
            </div>
          </div>
        </div>

        <div className="relative mt-12 md:mt-16">
          <figure className="ch-frame relative aspect-[16/10] overflow-hidden bg-ink-2 md:aspect-[21/7]">
            <img src={photoSrc("tower", 2200, 760)} alt={PHOTOS.tower.alt} fetchPriority="high" className="ind-photo h-full w-full object-cover" />
            <figcaption className="ch-fade label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">Fig. 01 — Illustrative architecture</figcaption>
          </figure>
          <span aria-hidden className="ix-tick -left-[6px] -top-[6px] text-signal" />
          <span aria-hidden className="ix-tick -bottom-[6px] -right-[6px] text-signal" />
        </div>
        <span aria-hidden className="ch-rule mt-10 block h-px origin-left bg-line" />
      </div>
    </section>
  );
}
