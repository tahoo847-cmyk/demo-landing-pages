"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { MaskLines, GhostButton } from "@/components/infrastructure/ui";
import { Head, revealHead } from "@/components/industries/parts";
import ScrollButton from "./ScrollButton";

export default function ContactClosing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".cc-v", { scaleY: 0 }, { scaleY: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 25%", scrub: 0.6 } });
      gsap.fromTo(".cc-h", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".cc-h", start: "top 95%", end: "top 60%", scrub: 0.6 } });
      gsap.fromTo(".cc-title", { y: 60 }, { y: -30, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root }
  );

  return (
    <section id="next" ref={root} aria-labelledby="cc-title" className="relative overflow-hidden py-[14vh] md:py-[20vh]">
      {/* Architectural grid: thin vertical lines drawn on scroll */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto grid max-w-[1680px] grid-cols-4 px-5 md:grid-cols-6 md:px-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <span key={i} className={`cc-v block h-full origin-top border-l border-ink/[0.07] ${i > 3 ? "hidden md:block" : ""}`} />
        ))}
      </div>
      <div className="relative mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="03 / The next frontier" meta="ZenG · Intelligent infrastructure" />
        <h2 id="cc-title" className="cc-title mt-16 text-[clamp(2.8rem,8.4vw,10.4rem)] font-medium leading-[0.9] tracking-[-0.062em] md:mt-24">
          <MaskLines lines={["The future is built", <>through connection<span key="d" className="text-signal">.</span></>]} cls="ind-line" />
        </h2>
        <span aria-hidden className="cc-h mt-14 block h-px origin-left bg-ink/25 md:mt-20" />
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <p className="ind-fade text-[clamp(1.25rem,1.8vw,1.9rem)] font-medium leading-[1.2] tracking-[-0.025em] lg:col-span-6">
            Let&apos;s begin a conversation about the infrastructure behind tomorrow&apos;s intelligence.
          </p>
          <div className="ind-fade flex flex-wrap items-center gap-3 lg:col-span-5 lg:col-start-8 lg:justify-end">
            <ScrollButton target="#inquiry">Start Your Inquiry</ScrollButton>
            <GhostButton href="/infrastructure">Explore Infrastructure</GhostButton>
          </div>
        </div>
      </div>
    </section>
  );
}
