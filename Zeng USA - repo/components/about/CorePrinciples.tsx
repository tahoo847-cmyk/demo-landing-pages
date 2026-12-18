"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { shapeStyle, type ShapeKey } from "@/components/hero/tiles";
import { ArrowUpRight } from "@/components/Nav";

type Principle = { n: string; name: string; lead: string; text: string; img: string; alt: string; shape: ShapeKey };

const PRINCIPLES: Principle[] = [
  {
    n: "01",
    name: "Scalability",
    lead: "Designed for evolving demands.",
    text: "Our infrastructure direction considers the changing computing requirements of organizations as their workloads and ambitions grow.",
    img: "/images/about/principle-scalability.webp",
    alt: "Rows of servers glowing with blue status lights — conceptual imagery",
    shape: "sq",
  },
  {
    n: "02",
    name: "Efficiency",
    lead: "Every resource has a purpose.",
    text: "We prioritize thoughtful infrastructure planning that considers computing resources, energy requirements, and thermal management.",
    img: "/images/about/principle-efficiency.webp",
    alt: "Industrial cooling fans on a rooftop — conceptual imagery",
    shape: "arch",
  },
  {
    n: "03",
    name: "Reliability",
    lead: "Resilience by design.",
    text: "We regard dependable infrastructure architecture and system resilience as essential design priorities.",
    img: "/images/about/principle-reliability.webp",
    alt: "Network switch with blue and orange patch cables — conceptual imagery",
    shape: "qtl",
  },
  {
    n: "04",
    name: "Innovation",
    lead: "Always looking forward.",
    text: "Our vision is informed by emerging computing technologies and the evolving requirements of artificial intelligence.",
    img: "/images/about/principle-innovation.webp",
    alt: "Motherboard with a central processor — conceptual imagery",
    shape: "circle",
  },
];

export default function CorePrinciples() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null); // small screens: image drawer

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".pr-row-head > *",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".pr-row-head", start: "top 92%", end: "top 70%", scrub: 0.6 } }
      );
      gsap.fromTo(
        ".pr-word",
        { yPercent: 112 },
        { yPercent: 0, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".pr-title", start: "top 90%", end: "top 55%", scrub: 0.7 } }
      );
      gsap.utils.toArray<HTMLElement>(".pr-row").forEach((row) => {
        gsap.fromTo(
          row.querySelector(".pr-rule"),
          { scaleX: 0 },
          { scaleX: 1, ease: "power2.inOut", scrollTrigger: { trigger: row, start: "top 92%", end: "top 62%", scrub: 0.6 } }
        );
        gsap.fromTo(
          row.querySelectorAll(".pr-in"),
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, stagger: 0.06, ease: "power2.out", scrollTrigger: { trigger: row, start: "top 90%", end: "top 62%", scrub: 0.6 } }
        );
      });
      gsap.fromTo(
        ".pr-preview",
        { clipPath: "inset(12% 12% 12% 12%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: ".pr-preview", start: "top 92%", end: "top 55%", scrub: 0.6 } }
      );
    },
    { scope: root }
  );

  // The preview frame morphs through brand shapes as the focus changes.
  useGSAP(
    () => {
      const d = prefersReducedMotion() ? 0 : 0.8;
      gsap.to(".pr-shape", { ...shapeStyle(PRINCIPLES[active].shape), duration: d, ease: "power3.inOut", overwrite: "auto" });
      gsap.utils.toArray<HTMLElement>(".pr-img").forEach((img, i) =>
        gsap.to(img, { opacity: i === active ? 1 : 0, scale: i === active ? 1 : 1.1, duration: d, ease: "power2.inOut", overwrite: "auto" })
      );
      gsap.to(".pr-digit", { yPercent: (-100 / PRINCIPLES.length) * active, duration: d, ease: "power3.inOut", overwrite: "auto" });
    },
    { scope: root, dependencies: [active] }
  );

  return (
    <section id="about-principles" ref={root} aria-labelledby="pr-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="pr-row-head flex items-center justify-between border-t border-line pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> 04 / Our principles
          </p>
          <p className="label text-mute">Design priorities</p>
        </div>

        <h2
          id="pr-title"
          className="pr-title mt-10 text-[clamp(2.6rem,7vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.055em] md:mt-14"
        >
          <span className="ab-mask">
            <span className="pr-word">
              Built with <span className="text-signal">intention.</span>
            </span>
          </span>
        </h2>

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-6">
          {/* ---------- Rows ---------- */}
          <ol className="lg:col-span-8">
            {PRINCIPLES.map((p, i) => (
              <li
                key={p.n}
                className="pr-row group relative"
                data-active={active === i}
                data-open={open === i}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span aria-hidden className="pr-rule absolute inset-x-0 top-0 h-px origin-left bg-line" />
                <button
                  type="button"
                  aria-expanded={open === i}
                  aria-controls={`pr-media-${i}`}
                  onClick={() => {
                    setActive(i);
                    setOpen((o) => (o === i ? null : i));
                  }}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 py-7 text-left md:gap-x-8 md:py-9 lg:cursor-default"
                >
                  <span className="pr-num pr-in pt-[0.5em] font-mono text-[13px] text-mute transition-colors duration-500">{p.n}</span>
                  <span className="pr-in min-w-0">
                    <span className="block text-[clamp(2.3rem,5.4vw,5.8rem)] font-medium tracking-[-0.05em]">
                      <span className="pr-roll">
                        <span>{p.name}</span>
                        <span aria-hidden className="text-signal">
                          {p.name}
                        </span>
                      </span>
                    </span>
                    <span className="mt-3 block text-[clamp(1.05rem,1.35vw,1.35rem)] font-medium tracking-[-0.02em] lg:hidden">
                      {p.lead}
                    </span>
                  </span>
                  <span className="pr-arrow pr-in mt-[0.6em] grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-all duration-500 ease-out-expo md:h-12 md:w-12">
                    <ArrowUpRight />
                  </span>
                </button>

                {/* Description — always visible */}
                <div className="pr-in -mt-2 grid gap-2 pb-8 pl-[calc(13px*2+1rem)] md:pl-[calc(13px*2+2rem)] lg:grid-cols-2 lg:gap-8 lg:pb-10">
                  <p className="hidden text-[clamp(1.05rem,1.35vw,1.35rem)] font-medium leading-[1.25] tracking-[-0.02em] lg:block">{p.lead}</p>
                  <p className="max-w-[46ch] text-[15px] leading-[1.55] text-ink/75">{p.text}</p>
                </div>

                {/* Small screens: tap to reveal the image */}
                <div id={`pr-media-${i}`} className="pr-media lg:hidden">
                  <div className="overflow-hidden">
                    <div className="relative mb-8 aspect-[16/10] overflow-hidden bg-ink-2" style={shapeStyle(p.shape === "circle" ? "arch" : p.shape)}>
                      <Image src={p.img} alt={p.alt} fill sizes="100vw" className="object-cover" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
            <li aria-hidden className="h-px bg-line" />
          </ol>

          {/* ---------- Controlled preview (desktop) ---------- */}
          <div aria-hidden className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-[110px]">
              <div className="pr-preview relative aspect-[4/5] w-full">
                <div className="pr-shape absolute inset-0 overflow-hidden bg-ink-2" style={shapeStyle("sq")}>
                  {PRINCIPLES.map((p, i) => (
                    <div key={p.n} className="pr-img absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
                      <Image src={p.img} alt="" fill sizes="30vw" className="object-cover" />
                    </div>
                  ))}
                </div>
                <span className="ab-tick -left-[5px] -top-[5px] text-ink" />
                <span className="ab-tick -bottom-[5px] -right-[5px] text-ink" />
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="flex items-baseline font-mono text-[clamp(2.4rem,3.6vw,3.6rem)] leading-none tracking-[-0.06em]">
                  0
                  <span className="relative inline-block h-[1em] overflow-hidden">
                    <span className="pr-digit flex flex-col text-signal">
                      {PRINCIPLES.map((p) => (
                        <span key={p.n} className="block h-[1em]">
                          {p.n[1]}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
                <span className="label text-[10px] text-mute">Conceptual imagery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
