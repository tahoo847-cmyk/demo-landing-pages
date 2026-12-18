"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { MaskLines, PrimaryButton } from "@/components/infrastructure/ui";
import { Head, revealHead } from "./parts";

const FOCUS: [string, string][] = [
  ["Capacity", "Infrastructure planning around evolving computational requirements."],
  ["Connectivity", "Network architecture considerations for distributed computing environments."],
  ["Critical Systems", "Power and thermal management considerations for advanced computing infrastructure."],
  ["Expansion", "Modular infrastructure planning that considers future development."],
];

export default function CloudIndustry() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".cl-frame", { clipPath: "inset(14% 12% 14% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: ".cl-frame", start: "top 90%", end: "top 20%", scrub: 0.7 } });
      gsap.fromTo(".cl-frame img", { scale: 1.32 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: ".cl-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".cl-type", { y: 90 }, { y: -50, ease: "none", scrollTrigger: { trigger: ".cl-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".cl-focus", root.current).forEach((f, i) => {
        gsap.fromTo(f, { opacity: 0, y: 26 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".cl-grid", start: `top ${92 - i * 5}%`, end: `top ${70 - i * 5}%`, scrub: 0.6 } });
        gsap.fromTo(f.querySelector(".cl-rule"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".cl-grid", start: `top ${90 - i * 5}%`, end: `top ${66 - i * 5}%`, scrub: 0.6 } });
      });
    },
    { scope: root }
  );

  return (
    <section id="cloud" ref={root} aria-labelledby="cl-title" className="relative bg-ink py-[14vh] text-paper md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="04 / Cloud computing" meta="Industry 03 / Cloud infrastructure" dark />
      </div>

      <div className="relative mt-12 md:mt-16">
        <figure className="cl-frame relative h-[78vh] min-h-[480px] overflow-hidden bg-ink-2">
          <img src={photoSrc("corridor", 2400, 1300)} alt={PHOTOS.corridor.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.15)_0%,rgba(14,16,19,0.1)_45%,rgba(14,16,19,0.82)_100%)]" />
          <figcaption className="label absolute right-4 top-4 bg-ink/60 px-2 py-1 text-[9.5px] text-white/75 md:right-10">Fig. 06 — Illustrative photography</figcaption>
        </figure>
        <div className="cl-type pointer-events-none absolute inset-x-0 bottom-[6vh] mx-auto max-w-[1680px] px-5 md:px-10">
          <h2 id="cl-title" className="text-[clamp(2.6rem,7.4vw,9rem)] font-medium leading-[0.9] tracking-[-0.06em]">
            <MaskLines lines={["Scale without", "standing still."]} cls="ind-line" muted="text-white/55" />
          </h2>
        </div>
      </div>

      <div className="mx-auto mt-14 max-w-[1680px] px-5 md:mt-20 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-6">
          <p className="ind-fade text-[clamp(1.15rem,1.5vw,1.55rem)] font-medium leading-[1.25] tracking-[-0.02em] lg:col-span-5">
            Cloud computing providers face evolving demands for computing capacity, connectivity, energy efficiency, and
            infrastructure adaptability.
          </p>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="ind-fade text-[15px] leading-[1.6] text-white/65">
              Infrastructure planning must consider the relationship between computational resources, physical environments,
              critical systems, and future workload requirements.
            </p>
            <p className="ind-fade mt-4 text-[15px] leading-[1.6] text-white/65">
              ZenG&apos;s infrastructure direction considers modular development, integrated power and cooling systems, network
              architecture, and scalable computing environments that can accommodate changing requirements.
            </p>
          </div>
        </div>

        <ol className="cl-grid mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {FOCUS.map(([t, d], i) => (
            <li key={t} className="cl-focus relative pt-6">
              <span aria-hidden className="cl-rule absolute left-0 right-0 top-0 h-px origin-left bg-white/20" />
              <span aria-hidden className="absolute left-0 top-0 h-[3px] w-8 bg-signal" />
              <p className="font-mono text-[12px] text-signal">0{i + 1}</p>
              <h3 className="mt-3 text-[clamp(1.35rem,1.8vw,1.9rem)] font-medium tracking-[-0.035em]">{t}</h3>
              <p className="mt-3 text-[14.5px] leading-[1.55] text-white/60">{d}</p>
            </li>
          ))}
        </ol>
        <div className="ind-fade mt-14">
          <PrimaryButton href="/infrastructure#scale" dark>
            Explore Scalable Infrastructure
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
}
