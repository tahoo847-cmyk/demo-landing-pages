"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { MaskLines, PrimaryButton } from "@/components/infrastructure/ui";
import { Head, AreaRows, revealHead } from "./parts";

const AREAS: [string, string][] = [
  ["High-Performance Computing", "Computing infrastructure considerations for complex computational workloads."],
  ["Scientific Simulations", "Advanced processing environments intended to support computationally demanding research applications."],
  ["Research Data Processing", "Infrastructure considerations for large-scale data analysis and processing requirements."],
  ["Machine Learning Research", "Computing environments aligned with evolving machine learning development and experimentation requirements."],
];

const PANELS: { p: PhotoKey; tag: string; w: string; ratio: string }[] = [
  { p: "lab", tag: "R—01 · Research environment", w: "lg:w-[52vw]", ratio: "aspect-[16/10]" },
  { p: "chip", tag: "R—02 · Computing hardware", w: "lg:w-[24vw]", ratio: "aspect-[3/4]" },
  { p: "fiber", tag: "R—03 · Connectivity", w: "lg:w-[34vw]", ratio: "aspect-[4/3]" },
  { p: "cooling", tag: "R—04 · Thermal systems", w: "lg:w-[24vw]", ratio: "aspect-[3/4]" },
];

export default function ResearchIndustry() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const scope = root.current!;
      revealHead(scope);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const vp = scope.querySelector<HTMLElement>(".rs-vp")!;
        const track = scope.querySelector<HTMLElement>(".rs-track")!;
        // A contained horizontal pass: the track drifts left as the viewport crosses the screen (no pin).
        gsap.fromTo(track, { x: 0 }, { x: () => -(track.scrollWidth - vp.clientWidth), ease: "none", scrollTrigger: { trigger: vp, start: "top 85%", end: "bottom 10%", scrub: 0.8, invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>(".rs-panel", scope).forEach((p, i) => {
          gsap.fromTo(p.querySelector(".rs-mask"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: vp, start: `top ${92 - i * 12}%`, end: `top ${50 - i * 12}%`, scrub: 0.6 } });
          gsap.fromTo(p.querySelector("img"), { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: vp, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".rs-mask", scope).forEach((m) =>
          gsap.fromTo(m, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: m, start: "top 92%", end: "top 55%", scrub: 0.6 } })
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="research" ref={root} aria-labelledby="rs-title" className="relative bg-paper-2 py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="05 / Research & development" meta="Industry 04 / Advanced research" />
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="rs-title" className="text-[clamp(2.6rem,6.4vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.058em] lg:col-span-7">
            <MaskLines lines={["Computing beyond", "boundaries."]} cls="ind-line" />
          </h2>
          <div className="lg:col-span-4 lg:col-start-9 lg:pb-3">
            <p className="ind-fade text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-ink/75">
              Research and development organizations increasingly depend on advanced computing to explore complex scientific
              questions, develop emerging technologies, and perform computationally demanding simulations.
            </p>
          </div>
        </div>
      </div>

      <div className="rs-vp mt-14 overflow-hidden md:mt-20">
        <div className="rs-track flex flex-col gap-6 px-5 md:px-10 lg:w-max lg:flex-row lg:items-end lg:gap-5">
          {PANELS.map((p) => (
            <figure key={p.p} className={`rs-panel w-full shrink-0 ${p.w}`}>
              <div className={`rs-mask ind-hover relative ${p.ratio} overflow-hidden bg-ink-2`}>
                <img src={photoSrc(p.p, 1500, 1000)} alt={PHOTOS[p.p].alt} loading="lazy" className="ind-photo h-full w-full scale-x-[1.0] object-cover" />
              </div>
              <figcaption className="label mt-3 flex justify-between gap-3 border-t border-line pt-2 text-[9.5px] text-ink/70">
                <span>{p.tag}</span>
                <span className="text-mute">Illustrative</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-[1680px] px-5 md:mt-20 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <p className="ind-fade text-[15px] leading-[1.6] text-ink/70">
              High-performance computing and machine learning infrastructure can play an important role in supporting
              data-intensive research environments.
            </p>
            <p className="ind-fade mt-4 text-[15px] leading-[1.6] text-ink/70">
              ZenG&apos;s infrastructure focus considers the processing, connectivity, energy, and scalability requirements
              behind advanced computational research.
            </p>
            <div className="ind-fade mt-10">
              <PrimaryButton href="/infrastructure#high-performance-computing">Explore High-Performance Computing</PrimaryButton>
            </div>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <AreaRows items={AREAS} />
          </div>
        </div>
      </div>
    </section>
  );
}
