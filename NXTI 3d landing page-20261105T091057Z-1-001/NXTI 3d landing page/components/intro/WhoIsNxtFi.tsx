"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HEADLINE = ["Built for Commerce", "Beyond Borders."];
/** The same four stages the hero and The Challenge describe, named once here so the visitor meets them before the detail. */
const FLOW = ["Digital asset payment", "Fiat conversion", "Payment routing", "Local currency settlement"];
/** Scroll length of the pinned stage sequence, in viewports. Short on purpose: a pause, not a detour. */
const PIN = 1.3;
/** Stage label opacity before the line reaches it, and after the line has moved on. */
const INACTIVE = 0.36;
const DONE = 0.72;

/** Pins the section briefly while a scrubbed line walks the four stages, lighting each as it arrives. */
function pinStages(section: HTMLElement) {
  const q = gsap.utils.selector(section);
  const bodies = q("[data-step-body]");
  const dots = q("[data-step-dot]");

  gsap.set(q("[data-intro-progress]"), { scaleX: 0, transformOrigin: "0% 50%" });
  gsap.set(bodies, { opacity: INACTIVE });
  gsap.set(dots, { scale: 0, autoAlpha: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      id: "intro-timeline",
      trigger: section,
      start: "top top",
      end: () => `+=${innerHeight * PIN}`,
      pin: true,
      scrub: 0.7,
      anticipatePin: 1,
    },
  });

  // One unit per stage: the line reaches each stage as it lights up, and the previous one steps back.
  tl.to(q("[data-intro-progress]"), { scaleX: 1, duration: FLOW.length - 0.4 }, 0.2);
  FLOW.forEach((_, i) => {
    const at = 0.2 + i;
    tl.to(dots[i], { scale: 1, autoAlpha: 1, duration: 0.25, ease: "back.out(2)" }, at)
      .to(bodies[i], { opacity: 1, y: -5, duration: 0.3, ease: "power2.out" }, at);
    if (i > 0) tl.to(bodies[i - 1], { opacity: DONE, y: 0, duration: 0.3, ease: "power2.inOut" }, at);
  });

  // All four settle fully visible, then a short rest before the pin releases into The Challenge.
  tl.to(bodies, { opacity: 1, y: 0, duration: 0.35, ease: "power2.inOut" }, FLOW.length - 0.2).to({}, { duration: 0.45 });
}

/**
 * A quiet, type-only pause between the hero's laptop and The Challenge's coin.
 * It sits on the same near-black ground as both neighbours, so the hand-offs need no colour change.
 */
export function WhoIsNxtFi() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" }, (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
        // Reduced motion: no pin and no initial states, so the section stays fully visible as written.
        if (!motion) return;
        // Initial states are set here, not in the markup, so the section reads in full without JavaScript.
        gsap.set("[data-intro-eyebrow]", { autoAlpha: 0, y: 10 });
        gsap.set("[data-intro-line] > span", { yPercent: 112, autoAlpha: 0 });
        gsap.set("[data-intro-fade]", { autoAlpha: 0, y: 22 });
        gsap.set("[data-intro-step]", { autoAlpha: 0, y: 14 });

        // The stage sequence pins, so it runs only on desktop widths, where the whole section fits one screen.
        // It is created first, so every trigger after it, The Challenge's included, is measured with its spacing.
        if (wide) pinStages(root.current!);

        // Reveals are scrubbed, so they reverse cleanly when the visitor scrolls back up into the hero.
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: root.current, start: "top 80%", end: "top 6%", scrub: 0.8 },
          })
          .to("[data-intro-eyebrow]", { autoAlpha: 1, y: 0, duration: 0.2, ease: "sine.out" }, 0)
          .to("[data-intro-line] > span", { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out", stagger: 0.12 }, 0.1)
          .to("[data-intro-fade]", { autoAlpha: 1, y: 0, duration: 0.35, ease: "sine.out", stagger: 0.16 }, 0.42)
          .to("[data-intro-step]", { autoAlpha: 1, y: 0, duration: 0.25, ease: "sine.out", stagger: 0.06 }, 0.75);

        // Gentle depth: the headline drifts a little slower than the page, the glow a little faster.
        gsap.fromTo(
          "[data-intro-head]",
          { y: 30 },
          { y: -30, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          "[data-intro-glow]",
          { yPercent: -38, opacity: 0.55 },
          { yPercent: -62, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <>
      {/* Fades the hero's studio floor into this section's ground, so no edge shows between them. */}
      <div aria-hidden className="pointer-events-none relative z-20 h-0">
        <div className="absolute inset-x-0 bottom-0 h-[42svh] bg-linear-to-b from-transparent to-[#0a0e0d]" />
      </div>
      <section
        ref={root}
        id="about"
        aria-labelledby="who-is-nxtfi"
        className="relative z-30 isolate w-full overflow-hidden bg-[#0a0e0d] px-6 pt-[18svh] pb-[20svh] text-[#eef2f0] lg:px-12 lg:pt-[22svh] lg:pb-[24svh]"
      >
        <div
          aria-hidden
          data-intro-glow
          className="pointer-events-none absolute top-1/2 left-[62%] -z-10 h-[90vmax] w-[90vmax] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(closest-side, rgb(14 107 82 / 0.34), rgb(14 107 82 / 0.1) 50%, transparent)" }}
        />
        {/* Returns the ground to plain near-black at both edges, matching the hero's end and The Challenge's start. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30%] bg-linear-to-t from-transparent to-[#0a0e0d]" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-linear-to-b from-transparent to-[#0a0e0d]" />

        <p
          data-intro-eyebrow
          className="flex items-center gap-4 font-mono text-[0.68rem] tracking-[0.14em] text-[#7fd6b8] uppercase"
        >
          Who is NxtFi
          <span aria-hidden className="h-px w-16 bg-[#7fd6b8]/40" />
        </p>

        <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <h2
            id="who-is-nxtfi"
            data-intro-head
            aria-label={HEADLINE.join(" ")}
            className="font-display text-[clamp(2.5rem,10.5vw,4rem)] leading-[1.04] font-light tracking-[-0.022em] lg:col-span-7 lg:text-[min(6vw,12svh)]"
          >
            {HEADLINE.map((line) => (
              <span key={line} data-intro-line aria-hidden className="block overflow-clip pb-[0.08em]">
                <span className="inline-block">{line}</span>
              </span>
            ))}
          </h2>

          <div className="lg:col-span-5 lg:pb-[0.6em]">
            <p data-intro-fade className="text-[1.15rem] leading-[1.5] text-[#eef2f0] lg:text-[min(1.45vw,3svh)]">
              NxtFi is a merchant-focused cross-border payment orchestration solution designed to connect digital asset
              transactions with local payment networks.
            </p>
            <p data-intro-fade className="mt-5 text-[0.98rem] leading-relaxed text-white/62 lg:mt-6 lg:text-[min(1.05vw,2.2svh)]">
              By coordinating digital asset payment flows, conversion, routing, and local currency settlement through payment
              infrastructure partners, NxtFi aims to simplify the complexities of international commerce.
            </p>
          </div>
        </div>

        <div className="mt-16 lg:mt-[12svh]">
          <p data-intro-fade className="text-sm text-white/62">How one payment moves</p>
          <ol className="relative mt-5 grid grid-cols-1 gap-y-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-12">
            {/* Travels across all four stages; it sits over the hairlines, so the row keeps its shape when it is empty. */}
            <span
              aria-hidden
              data-intro-progress
              className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-px bg-[#7fd6b8] shadow-[0_0_10px_rgb(127_214_184/0.55)] lg:block"
              style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
            />
            {FLOW.map((step, i) => (
              <li key={step} data-intro-step className="relative border-t border-white/16 pt-4">
                <span
                  aria-hidden
                  data-step-dot
                  className="absolute -top-[4px] left-0 z-20 hidden size-[7px] rounded-full bg-[#7fd6b8] shadow-[0_0_0_4px_rgb(127_214_184/0.14),0_0_14px_rgb(127_214_184/0.6)] lg:block"
                />
                <div data-step-body>
                  <span className="font-mono text-[0.68rem] tracking-[0.14em] text-[#7fd6b8]">0{i + 1}</span>
                  <span className="mt-2 block text-[0.98rem] text-[#eef2f0]/88 lg:text-[min(1.15vw,2.4svh)]">{step}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
