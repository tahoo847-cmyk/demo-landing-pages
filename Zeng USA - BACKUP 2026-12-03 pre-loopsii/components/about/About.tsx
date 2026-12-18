"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const TITLE: { words: string[]; className?: string }[] = [
  { words: ["Intelligence"] },
  { words: ["Begins", "With"], className: "md:pl-[16.6%]" },
  { words: ["Infrastructure."], className: "fill-word" },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const finalState = () => gsap.set(".about-word", { opacity: 1 });

      if (prefersReducedMotion()) {
        finalState();
        return;
      }

      /* ---------- Headline: scroll-scrubbed reading reveal ---------- */
      gsap.fromTo(
        ".about-word",
        { opacity: 0.1, yPercent: 18 },
        {
          opacity: 1,
          yPercent: 0,
          ease: "none",
          stagger: 0.15,
          scrollTrigger: { trigger: ".about-title", start: "top 88%", end: "bottom 60%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".fill-word .about-word",
        { backgroundPosition: "100% 0%" },
        {
          backgroundPosition: "0% 0%",
          ease: "none",
          scrollTrigger: { trigger: ".about-title", start: "top 70%", end: "bottom 30%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".about-meta > *",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: ".about-meta", start: "top 85%" },
        }
      );
      // Oversized backdrop index drifts against the type (parallax layer)
      gsap.fromTo(
        ".about-index",
        { yPercent: 30 },
        {
          yPercent: -30,
          ease: "none",
          scrollTrigger: { trigger: ".about-intro", start: "top bottom", end: "bottom top", scrub: true },
        }
      );

    },
    { scope: root }
  );

  return (
    <section id="about" ref={root} aria-labelledby="about-title" className="relative bg-ink">
      {/* ---------- Intro: oversized editorial type ---------- */}
      <div className="about-intro relative mx-auto max-w-[1680px] overflow-hidden px-5 pb-[10vh] pt-[10vh] md:px-10 md:pt-[12vh] lg:pb-[12vh]">
        <span
          aria-hidden
          className="about-index pointer-events-none absolute -right-[2vw] top-[6vh] select-none font-mono text-[34vw] font-light leading-none tracking-[-0.08em] text-bone/[0.03] md:text-[26vw]"
        >
          02
        </span>

        <div className="about-meta relative mb-12 grid grid-cols-12 gap-4 border-t border-line pt-5 md:mb-16">
          <span className="label col-span-4 text-signal md:col-span-2">02 — About</span>
          <span className="label col-span-8 text-bone/80 md:col-span-4">Built for what&apos;s next</span>
          <p className="col-span-12 max-w-[38ch] text-[13.5px] leading-relaxed text-mute md:col-span-4 md:col-start-9 md:text-right">
            An infrastructure development company — focused on the physical foundations of AI, not on
            reselling cloud capacity.
          </p>
        </div>

        <h2
          id="about-title"
          className="about-title relative text-[clamp(3rem,10.4vw,11.5rem)] font-medium leading-[0.9] tracking-[-0.055em]"
        >
          {TITLE.map((line, li) => (
            <span key={li} className={`block ${line.className ?? ""}`}>
              {line.words.map((w, wi) => (
                <span key={wi}>
                  <span className="about-word inline-block">{w}</span>
                  {wi < line.words.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>

    </section>
  );
}
