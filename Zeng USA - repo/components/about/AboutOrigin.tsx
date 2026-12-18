"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

const HEADLINE = "The intelligence of tomorrow begins with the infrastructure of today.";
const PARAS = [
  "Artificial intelligence is transforming industries, redefining how organizations operate, innovate, and solve complex challenges. Behind every advancement lies a physical foundation of computing, energy, connectivity, and intelligent engineering.",
  "ZenG was established to address the evolving infrastructure requirements of America’s technology ecosystem.",
  "Our focus is on developing scalable computing environments that bring together the essential systems behind artificial intelligence, machine learning, cloud computing, and high-performance workloads.",
];

export default function AboutOrigin() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // Label row
      gsap.fromTo(
        ".ao-row > *",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".ao-row", start: "top 92%", end: "top 70%", scrub: 0.6 } }
      );

      // Headline: muted grey → ink, word by word, with the scroll.
      gsap.fromTo(
        ".ao-word",
        { color: "rgba(14,16,19,0.16)", yPercent: 18 },
        {
          color: (i: number, el: HTMLElement) => (el.dataset.accent ? "#ff5a1f" : "#0e1013"),
          yPercent: 0,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: ".ao-title", start: "top 85%", end: "bottom 45%", scrub: 0.6 },
        }
      );

      // Photograph: an architectural slit opens to the full plate, image drifts inside.
      gsap.fromTo(
        ".ao-plate",
        { clipPath: "inset(46% 0% 46% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power2.out",
          scrollTrigger: { trigger: ".ao-figure", start: "top 90%", end: "top 35%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".ao-plate-in",
        { yPercent: -8, scale: 1.18 },
        { yPercent: 8, scale: 1.04, ease: "none", scrollTrigger: { trigger: ".ao-figure", start: "top bottom", end: "bottom top", scrub: true } }
      );

      // Technical divider lines draw left → right.
      gsap.utils.toArray<HTMLElement>(".ao-rule").forEach((el) =>
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 62%", scrub: 0.6 } }
        )
      );
      gsap.utils.toArray<HTMLElement>(".ao-vrule").forEach((el) =>
        gsap.fromTo(
          el,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "bottom 60%", scrub: 0.6 } }
        )
      );

      // Supporting paragraphs: restrained, staggered rise.
      gsap.utils.toArray<HTMLElement>(".ao-para").forEach((el) =>
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 66%", scrub: 0.6 } }
        )
      );

      // Asymmetric drift between the photograph and the text column.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(
          ".ao-text",
          { y: 80 },
          { y: -40, ease: "none", scrollTrigger: { trigger: ".ao-body", start: "top bottom", end: "bottom top", scrub: true } }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const words = HEADLINE.split(" ");

  return (
    <section
      id="about-origin"
      ref={root}
      aria-labelledby="ao-title"
      className="relative overflow-x-clip pb-[14vh] pt-[14vh] md:pt-[18vh]"
    >
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ao-row flex items-center justify-between border-t border-line pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> 01 / The origin
          </p>
          <p className="label text-mute">Why ZenG exists</p>
        </div>

        <h2
          id="ao-title"
          className="ao-title mt-10 max-w-[19ch] text-[clamp(2.3rem,5.6vw,6.4rem)] font-medium leading-[0.97] tracking-[-0.05em] md:mt-14"
        >
          {words.map((w, i) => (
            <span key={i}>
              <span className="ao-word inline-block" data-accent={w === "today." ? "1" : undefined}>
                {w}
              </span>{" "}
            </span>
          ))}
        </h2>

        <div className="ao-body mt-14 grid gap-12 md:mt-20 lg:grid-cols-12 lg:gap-6">
          {/* Photograph */}
          <figure className="ao-figure relative lg:col-span-7">
            <div className="relative">
              <div className="ao-plate relative aspect-[4/3] overflow-hidden bg-ink-2">
                <div className="ao-plate-in absolute inset-0">
                  <Image
                    src="/images/about/origin-floor.webp"
                    alt="Server room with blue cabling overhead and rows of network cabinets — conceptual imagery"
                    fill
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover"
                  />
                </div>
                {/* Architectural notch: a paper-coloured step cut from the corner */}
                <span aria-hidden className="absolute bottom-0 right-0 h-[18%] w-[22%] bg-paper" />
                <span aria-hidden className="absolute bottom-[18%] right-0 h-[7px] w-[7px] translate-x-px bg-signal" />
              </div>
              <span aria-hidden className="ab-tick -left-[5px] -top-[5px] text-ink" />
              <span aria-hidden className="ab-tick -right-[5px] -top-[5px] text-ink" />
            </div>
            <figcaption className="mt-4 flex items-start justify-between gap-6">
              <span className="label text-[10px] text-mute">Fig. 01 — Conceptual. Not a ZenG facility.</span>
              <span className="label text-[10px] text-mute">Compute / Energy / Connectivity</span>
            </figcaption>
          </figure>

          {/* Text column */}
          <div className="ao-text relative lg:col-span-4 lg:col-start-9 lg:pt-[14vh]">
            <span aria-hidden className="ao-vrule absolute -left-6 top-0 hidden h-full w-px origin-top bg-line lg:block" />
            <ol className="flex flex-col">
              {PARAS.map((p, i) => (
                <li key={i} className="ao-para relative pb-8 pt-5">
                  <span aria-hidden className="ao-rule absolute inset-x-0 top-0 h-px origin-left bg-line" />
                  <span className="font-mono text-[12px] text-mute">01.{i + 1}</span>
                  <p
                    className={`mt-3 leading-[1.55] ${
                      i === 1
                        ? "text-[clamp(1.15rem,1.5vw,1.45rem)] font-medium leading-[1.3] tracking-[-0.02em] text-ink"
                        : "text-[clamp(15px,1.1vw,17px)] text-ink/75"
                    }`}
                  >
                    {p}
                  </p>
                </li>
              ))}
            </ol>

            <div className="ao-para relative mt-4 pt-6">
              <span aria-hidden className="ao-rule absolute inset-x-0 top-0 h-px origin-left bg-ink" />
              <p className="label flex items-center gap-2.5 text-[12px] text-ink">
                <span className="h-[7px] w-[7px] bg-signal" /> Engineered for what&apos;s next.
              </p>
              <svg viewBox="0 0 320 56" className="mt-6 w-full max-w-[320px] text-ink" aria-hidden>
                <path d="M0 48H320" stroke="currentColor" strokeOpacity="0.25" />
                {Array.from({ length: 17 }).map((_, i) => (
                  <path key={i} d={`M${i * 20} 48V${i % 4 === 0 ? 34 : 42}`} stroke="currentColor" strokeOpacity={i % 4 === 0 ? 0.6 : 0.25} />
                ))}
                <path d="M0 20H200L228 8H320" stroke="currentColor" strokeOpacity="0.5" fill="none" />
                <circle cx="228" cy="8" r="3" fill="#ff5a1f" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
