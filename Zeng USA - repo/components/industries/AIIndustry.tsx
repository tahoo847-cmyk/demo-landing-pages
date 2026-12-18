"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { MaskLines, PrimaryButton } from "@/components/infrastructure/ui";
import { Head, AreaRows, revealHead } from "./parts";

const AREAS: [string, string][] = [
  ["GPU Computing", "Computing infrastructure considerations for GPU-accelerated artificial intelligence workloads."],
  ["Model Training", "Advanced computing environments intended to address the computational requirements of AI and machine learning development."],
  ["AI Inference", "Infrastructure planning for the processing and deployment requirements of intelligent applications."],
  ["Scalable Computing", "Adaptable computing environments that consider evolving workloads and future capacity requirements."],
];

export default function AIIndustry() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".ai-frame", { clipPath: "inset(44% 0% 44% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: ".ai-frame", start: "top 85%", end: "top 15%", scrub: 0.7 } });
      gsap.fromTo(".ai-frame img", { yPercent: -10, scale: 1.25 }, { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ai-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".ai-tag", root.current).forEach((t, i) =>
        gsap.fromTo(t, { opacity: 0, x: -16 }, { opacity: 1, x: 0, ease: "none", scrollTrigger: { trigger: ".ai-frame", start: `top ${60 - i * 14}%`, end: `top ${45 - i * 14}%`, scrub: 0.6 } })
      );
    },
    { scope: root }
  );

  return (
    <section id="ai" ref={root} aria-labelledby="ai-title" className="relative bg-ink py-[14vh] text-paper md:py-[18vh]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.05] invert" />
      <div className="relative mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="02 / Artificial intelligence" meta="Industry 01 / AI & machine learning" dark />
        <h2 id="ai-title" className="mt-12 text-[clamp(2.6rem,7vw,8.4rem)] font-medium leading-[0.9] tracking-[-0.058em]">
          <MaskLines lines={["Infrastructure", "behind intelligence."]} cls="ind-line" muted="text-white/45" />
        </h2>

        <figure className="ai-frame relative mt-14 aspect-[4/3] overflow-hidden bg-ink-2 md:mt-20 md:aspect-[21/9]">
          <img src={photoSrc("robot", 2200, 940)} alt={PHOTOS.robot.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
          <p className="ai-tag label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">Industry 01 · AI & ML</p>
          <p className="ai-tag label absolute right-4 top-[38%] hidden bg-ink/70 px-2 py-1 text-[9.5px] text-white/85 md:block">Training → Inference → Deployment</p>
          <p className="ai-tag label absolute bottom-4 left-4 bg-ink/70 px-2 py-1 text-[9.5px] text-white/70">Fig. 05 — Illustrative photography</p>
          <span aria-hidden className="ix-tick bottom-3 right-3 text-signal" />
        </figure>

        <div className="mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <p className="ind-fade text-[clamp(1.2rem,1.6vw,1.65rem)] font-medium leading-[1.2] tracking-[-0.025em]">
              Artificial intelligence and machine learning organizations require computing environments capable of supporting
              increasingly demanding workloads, from model development and training to inference and deployment.
            </p>
            <p className="ind-fade mt-6 text-[15px] leading-[1.6] text-white/65">
              As AI applications evolve, computing infrastructure must consider processing requirements, data movement, thermal
              management, connectivity, and future scalability.
            </p>
            <p className="ind-fade mt-4 text-[15px] leading-[1.6] text-white/65">
              ZenG&apos;s infrastructure focus considers GPU-accelerated computing, high-performance processing, and scalable
              environments designed around the evolving requirements of AI innovation.
            </p>
            <div className="ind-fade mt-10">
              <PrimaryButton href="/infrastructure#ai-ml" dark>
                Explore AI Infrastructure
              </PrimaryButton>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="ind-fade label mb-4 text-[10px] text-white/45">Relevant infrastructure areas</p>
            <AreaRows items={AREAS} dark />
          </div>
        </div>
      </div>
    </section>
  );
}
