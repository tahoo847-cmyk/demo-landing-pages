"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { Head, revealHead } from "./parts";

const WORDS = ["Different", "challenges.", "Shared", "foundations."];
const PARAS = [
  "As artificial intelligence and advanced computing continue to reshape industries, organizations face increasingly complex infrastructure requirements.",
  "Although their applications may differ, many share essential infrastructure foundations: computing power, energy, thermal management, connectivity, and scalability.",
  "ZenG's focus is on developing computing infrastructure strategies that consider the distinct workloads, business objectives, and future ambitions of technology-driven organizations across the United States.",
];

export default function IndustryPerspective() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(
        ".ip-word",
        { color: "rgba(14,16,19,0.16)" },
        { color: (i: number) => (i === 3 ? "#ff5a1f" : "#0e1013"), stagger: 0.15, ease: "none", scrollTrigger: { trigger: ".ip-title", start: "top 85%", end: "bottom 50%", scrub: 0.6 } }
      );
      gsap.fromTo(".ip-frame", { clipPath: "polygon(22% 28%, 78% 28%, 78% 72%, 22% 72%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", ease: "power3.inOut", scrollTrigger: { trigger: ".ip-frame", start: "top 92%", end: "top 30%", scrub: 0.7 } });
      gsap.fromTo(".ip-frame img", { yPercent: -9, scale: 1.2 }, { yPercent: 9, scale: 1.06, ease: "none", scrollTrigger: { trigger: ".ip-frame", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".ip-rule", { scaleX: 0 }, { scaleX: 1, stagger: 0.15, ease: "none", scrollTrigger: { trigger: ".ip-body", start: "top 90%", end: "top 50%", scrub: 0.6 } });
    },
    { scope: root }
  );

  return (
    <section id="perspective" ref={root} aria-labelledby="ip-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="01 / Industry perspective" meta="Compute / Energy / Connectivity / Scale" />
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="ip-title" className="ip-title text-[clamp(2.6rem,6.6vw,7.8rem)] font-medium leading-[0.92] tracking-[-0.058em] lg:col-span-8">
            {WORDS.map((w, i) => (
              <span key={w} className="ip-word">
                {w}
                {i === 1 ? <br /> : " "}
              </span>
            ))}
          </h2>
          <p className="ind-fade max-w-[30ch] text-[clamp(1.2rem,1.7vw,1.8rem)] font-medium leading-[1.15] tracking-[-0.025em] lg:col-span-4 lg:pb-3">
            Computing is becoming fundamental to technology-driven industries.
          </p>
        </div>

        <figure className="ip-frame relative mt-14 aspect-[4/3] overflow-hidden bg-ink-2 md:mt-20 md:aspect-[21/9]">
          <img src={photoSrc("array", 2200, 940)} alt={PHOTOS.array.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
          <figcaption className="label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">Fig. 04 — Shared foundations · Illustrative</figcaption>
        </figure>

        <div className="ip-body mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-6">
          <p className="ind-fade label text-[11px] text-ink lg:col-span-3">
            Compute <span className="text-signal">/</span> Energy <span className="text-signal">/</span> Connectivity <span className="text-signal">/</span> Scale
          </p>
          <ol className="grid gap-8 md:grid-cols-3 md:gap-6 lg:col-span-9">
            {PARAS.map((p, i) => (
              <li key={i} className="ind-fade relative pt-5">
                <span aria-hidden className="ip-rule absolute left-0 right-0 top-0 h-px origin-left bg-ink/25" />
                <span className="font-mono text-[12px] text-signal">0{i + 1}</span>
                <p className="mt-3 text-[clamp(15px,1.05vw,17px)] leading-[1.6] text-ink/75">{p}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
