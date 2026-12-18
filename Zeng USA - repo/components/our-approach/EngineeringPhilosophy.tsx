"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { SectionLabel } from "@/components/infrastructure/ui";

const STATEMENT = ["Great", "infrastructure", "is", "not", "accidental.", "It", "is", "intentional."];
const PARAS = [
  "ZenG believes that advanced computing infrastructure should begin with a thorough understanding of business objectives, technical requirements, and future growth.",
  "Our engineering philosophy is centered on aligning computing resources, energy, thermal management, and connectivity with the evolving needs of technology-driven organizations.",
  "By considering infrastructure as an interconnected system, we aim to establish a thoughtful foundation for artificial intelligence, high-performance computing, and scalable technological development.",
];

export default function EngineeringPhilosophy() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".ep-word",
        { color: "rgba(14,16,19,0.16)" },
        {
          color: (i: number, el: HTMLElement) => (el.dataset.accent ? "#ff5a1f" : "#0e1013"),
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".ep-title", start: "top 80%", end: "bottom 45%", scrub: 0.6 },
        }
      );
      gsap.fromTo(".ep-rule", { scaleX: 0 }, { scaleX: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top 75%", end: "top 20%", scrub: 0.6 } });
      gsap.fromTo(".ep-vrule", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".ep-body", start: "top 85%", end: "bottom 60%", scrub: 0.6 } });
      gsap.fromTo(".ep-plate", { clipPath: "inset(48% 30% 48% 30%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: ".ep-plate", start: "top 92%", end: "top 40%", scrub: 0.7 } });
      gsap.fromTo(".ep-plate img", { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ep-plate", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".ep-inset", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: ".ep-inset", start: "top 90%", end: "top 55%", scrub: 0.6 } });
      gsap.fromTo(".ep-inset", { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: ".ep-inset", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".ep-para").forEach((p) =>
        gsap.fromTo(p, { opacity: 0, y: 26 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: p, start: "top 92%", end: "top 66%", scrub: 0.6 } })
      );
      gsap.fromTo(".ep-close", { opacity: 0, letterSpacing: "0.4em" }, { opacity: 1, letterSpacing: "0.12em", ease: "none", scrollTrigger: { trigger: ".ep-close", start: "top 95%", end: "top 70%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="philosophy" ref={root} aria-labelledby="ep-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="relative flex items-center justify-between pt-4">
          <span aria-hidden className="ep-rule absolute left-0 right-0 top-0 h-px origin-left bg-line" />
          <SectionLabel>01 / Our philosophy</SectionLabel>
          <p className="label hidden text-mute sm:block">Intent over accident</p>
        </div>

        <h2 id="ep-title" className="ep-title mt-12 max-w-[16ch] text-[clamp(2.6rem,6.6vw,7.6rem)] font-medium leading-[0.93] tracking-[-0.056em] md:mt-16">
          {STATEMENT.map((w, i) => (
            <span key={i} className="ep-word" data-accent={w === "intentional." ? "1" : undefined}>
              {w}{" "}
            </span>
          ))}
        </h2>

        <div className="mt-16 grid gap-12 md:mt-24 lg:grid-cols-12 lg:gap-6">
          {/* Large plate with an offset inset image */}
          <div className="relative lg:col-span-6">
            <figure className="ep-plate relative aspect-[4/5] overflow-hidden bg-ink-2 md:aspect-[5/6]">
              <img src={photoSrc("board", 1200, 1440)} alt={PHOTOS.board.alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
              <div aria-hidden className="fine-grid absolute inset-0 opacity-30 invert" />
              <figcaption className="label absolute bottom-4 left-4 bg-paper/85 px-2 py-1 text-[9.5px] text-ink/75">Fig. 02 — Planning at the level of the board</figcaption>
            </figure>
            <figure className="ep-inset absolute -bottom-10 right-[-4%] hidden aspect-[4/3] w-[48%] overflow-hidden border-[6px] border-paper bg-ink md:block">
              <img src={photoSrc("aerial", 800, 600)} alt={PHOTOS.aerial.alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
            </figure>
          </div>

          <div className="ep-body relative lg:col-span-5 lg:col-start-8 lg:pt-10">
            <span aria-hidden className="ep-vrule absolute -left-6 bottom-0 top-0 hidden w-px origin-top bg-line lg:block" />
            <p className="ep-para text-[clamp(1.4rem,2.2vw,2.3rem)] font-medium leading-[1.12] tracking-[-0.03em]">
              Technology evolves. Workloads grow. <span className="text-mute">Infrastructure must be prepared for both.</span>
            </p>
            <ol className="mt-12">
              {PARAS.map((p, i) => (
                <li key={i} className="ep-para relative flex gap-5 py-6">
                  <span aria-hidden className="ep-rule absolute left-0 right-0 top-0 h-px origin-left bg-line" />
                  <span className="font-mono text-[12px] text-signal">0{i + 1}</span>
                  <p className="max-w-[46ch] text-[clamp(15px,1.1vw,17.5px)] leading-[1.6] text-ink/75">{p}</p>
                </li>
              ))}
            </ol>
            <p className="ep-close label mt-10 text-[12px] text-ink">
              Think ahead<span className="text-signal">.</span> Engineer with purpose<span className="text-signal">.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
