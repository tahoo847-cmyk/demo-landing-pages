"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { MaskLines, PrimaryButton } from "@/components/infrastructure/ui";
import { Head, AreaRows, revealHead } from "./parts";

const AREAS: [string, string][] = [
  ["Enterprise Computing", "Infrastructure considerations for organizations exploring advanced computational workloads."],
  ["Advanced Data Processing", "Computing environments designed around increasingly complex data-intensive requirements."],
  ["Integrated Critical Systems", "Infrastructure planning that considers power, cooling, and networking as interconnected systems."],
  ["Long-Term Scalability", "Infrastructure strategies that consider future growth and evolving enterprise requirements."],
];

export default function EnterpriseIndustry() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".en-tall", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: ".en-tall", start: "top 90%", end: "top 25%", scrub: 0.7 } });
      gsap.fromTo(".en-small", { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: ".en-small", start: "top 95%", end: "top 55%", scrub: 0.7 } });
      gsap.fromTo(".en-tall-par", { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: ".en-visual", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".en-small-par", { y: 110 }, { y: -110, ease: "none", scrollTrigger: { trigger: ".en-visual", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".en-border-h", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".en-visual", start: "top 80%", end: "top 30%", scrub: 0.6 } });
      gsap.fromTo(".en-border-v", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".en-visual", start: "top 80%", end: "top 20%", scrub: 0.6 } });
      gsap.fromTo(".en-vlabel", { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".en-visual", start: "top 70%", end: "top 40%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="enterprise" ref={root} aria-labelledby="en-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="03 / Enterprise & technology" meta="Industry 02 / Enterprise & technology" />
        <div className="mt-12 grid gap-14 lg:grid-cols-12 lg:gap-6">
          {/* Visual: tall dominant photograph + smaller offset photograph */}
          <div className="en-visual relative lg:col-span-6">
            <span aria-hidden className="en-border-h absolute -left-3 -right-3 -top-3 h-px origin-left bg-ink/25" />
            <span aria-hidden className="en-border-v absolute -bottom-3 -left-3 -top-3 w-px origin-top bg-ink/25" />
            <div className="en-tall-par relative w-[82%]">
              <figure className="en-tall ind-hover relative aspect-[3/4] overflow-hidden bg-ink-2">
                <img src={photoSrc("tower", 1200, 1600)} alt={PHOTOS.tower.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
                <figcaption className="label absolute left-3 top-3 bg-paper px-2 py-1 text-[9.5px] text-ink">Enterprise architecture</figcaption>
              </figure>
            </div>
            <div className="en-small-par absolute -bottom-[6%] right-0 w-[44%]">
              <figure className="en-small ind-hover relative aspect-[4/5] overflow-hidden border-[6px] border-paper bg-ink-2">
                <img src={photoSrc("board", 800, 1000)} alt={PHOTOS.board.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
              </figure>
            </div>
            <p className="en-vlabel label absolute -right-1 top-0 hidden rotate-180 text-[10px] text-mute [writing-mode:vertical-rl] md:block">
              Industry 02 — Enterprise & technology · Illustrative
            </p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8 lg:pt-6">
            <p className="ind-fade font-mono text-[12px] text-signal">02</p>
            <h2 id="en-title" className="mt-4 text-[clamp(2.4rem,5vw,6rem)] font-medium leading-[0.92] tracking-[-0.056em]">
              <MaskLines lines={["Built for evolving", "ambitions."]} cls="ind-line" />
            </h2>
            <p className="ind-fade mt-8 text-[clamp(16px,1.2vw,18.5px)] leading-[1.55] text-ink/80">
              As enterprises and technology companies explore artificial intelligence, advanced analytics, and increasingly
              complex digital operations, their computing infrastructure requirements continue to evolve.
            </p>
            <p className="ind-fade mt-4 text-[15px] leading-[1.6] text-ink/70">
              Organizations must consider how computing resources, connectivity, energy systems, and infrastructure capacity align
              with their business objectives. ZenG&apos;s approach considers scalable computing environments and infrastructure
              planning aligned with long-term technology-driven growth.
            </p>
            <div className="mt-10">
              <AreaRows items={AREAS} />
            </div>
            <div className="ind-fade mt-10">
              <PrimaryButton href="/infrastructure#data-centers">Explore Enterprise Infrastructure</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
