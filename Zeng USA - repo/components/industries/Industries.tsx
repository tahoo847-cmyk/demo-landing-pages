"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { revealHead } from "@/lib/anim";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/photos";
import SectionHead from "@/components/ui/SectionHead";

type Industry = { title: string; desc: string; photo: PhotoKey };

const INDUSTRIES: Industry[] = [
  {
    title: "Artificial Intelligence Companies",
    desc: "Capacity for model training and inference as AI products move from research into production at scale.",
    photo: "chip",
  },
  {
    title: "Technology Enterprises",
    desc: "Dependable compute foundations for platforms and products with fast-growing infrastructure needs.",
    photo: "tower",
  },
  {
    title: "Cloud Computing Providers",
    desc: "Infrastructure capacity designed to support the expansion of cloud and hosting services.",
    photo: "fiber",
  },
  {
    title: "Machine Learning Organizations",
    desc: "Environments suited to data-intensive pipelines, experimentation and continuous training.",
    photo: "robot",
  },
  {
    title: "Research & Development Institutions",
    desc: "High-performance resources for simulation, modelling and computational research.",
    photo: "lab",
  },
  {
    title: "Large-Scale Enterprise Computing",
    desc: "Scalable infrastructure for organizations running demanding, business-critical workloads.",
    photo: "rack",
  },
];

// Staggered "bar" heights the panels rise from as the row scrolls in.
const RISE = [38, 14, 52, 24, 44, 8];

export default function Industries() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(0);
  const hovering = useRef(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".ind-panel");
        // Scroll-controlled grid transformation: uneven bars level out into one row.
        panels.forEach((p, i) =>
          gsap.fromTo(
            p,
            { clipPath: `inset(${RISE[i]}% 0% 0% 0% round 6px)` },
            {
              clipPath: "inset(0% 0% 0% 0% round 6px)",
              ease: "power2.out",
              scrollTrigger: { trigger: ".ind-row", start: "top 98%", end: "top 40%", scrub: 0.7 },
            }
          )
        );
        gsap.fromTo(
          ".ind-img",
          { yPercent: -5 },
          { yPercent: 5, ease: "none", scrollTrigger: { trigger: ".ind-row", start: "top bottom", end: "bottom top", scrub: true } }
        );
        // The open panel follows the scroll, unless the visitor is choosing with the pointer.
        const st = ScrollTrigger.create({
          trigger: ".ind-row",
          start: "top 62%",
          end: "bottom 30%",
          onUpdate: (self) => {
            if (hovering.current) return;
            const i = Math.min(INDUSTRIES.length - 1, Math.floor(self.progress * INDUSTRIES.length));
            setActive((prev) => (prev === i ? prev : i));
          },
        });
        return () => st.kill();
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".ind-item").forEach((el, i) =>
          gsap.fromTo(
            el,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              delay: i * 0.02,
              scrollTrigger: { trigger: el, start: "top 95%", end: "top 75%", scrub: 0.6 },
            }
          )
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="industries" ref={root} aria-labelledby="industries-title" className="relative py-[12vh] md:py-[14vh]">
      <SectionHead
        id="industries-title"
        label="Built for innovators"
        index="05 / Industries"
        lines={["Supporting the Next", "Generation of Technology."]}
        accent="Technology."
        description="Infrastructure designed around the evolving computing requirements of ambitious businesses and technology organizations."
      />

      <div className="mx-auto mt-12 max-w-[1680px] px-5 md:mt-16 md:px-10">
        <p className="label mb-4 text-[10px] text-mute">Industries we are building for — not a client list</p>

        {/* ---------- Desktop: expanding panel row ---------- */}
        <ul
          className="ind-row hidden h-[min(70vh,640px)] gap-2 lg:flex"
          onPointerEnter={() => (hovering.current = true)}
          onPointerLeave={() => (hovering.current = false)}
        >
          {INDUSTRIES.map((ind, i) => {
            const on = active === i;
            return (
              <li
                key={ind.title}
                className="ind-panel relative min-w-0 overflow-hidden rounded-[6px] bg-ink-2 text-paper transition-[flex-grow] duration-[900ms] ease-out-expo"
                style={{ flexGrow: on ? 5 : 1, flexBasis: 0 }}
              >
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`ind-desc-${i}`}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="absolute inset-0 text-left"
                >
                  <span className="absolute inset-0 overflow-hidden">
                    <span className="ind-img absolute inset-[-6%] block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoSrc(ind.photo, 1100, 1100)}
                        alt={PHOTOS[ind.photo].alt}
                        loading="lazy"
                        className={`h-full w-full object-cover transition-[transform,filter] duration-[1200ms] ease-out-expo ${
                          on ? "scale-100 brightness-100" : "scale-[1.15] brightness-[0.8]"
                        }`}
                      />
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={`absolute inset-0 transition-colors duration-700 ${
                      on
                        ? "bg-[linear-gradient(0deg,rgba(14,16,19,0.9)_0%,rgba(14,16,19,0.2)_55%,rgba(14,16,19,0)_100%)]"
                        : "bg-ink/55"
                    }`}
                  />

                  <span className="absolute left-4 top-4 label text-white/75">{String(i + 1).padStart(2, "0")}</span>

                  {/* Collapsed: vertical title */}
                  <span
                    aria-hidden={on}
                    className={`absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] transition-opacity duration-500 [writing-mode:vertical-rl] rotate-180 ${
                      on ? "opacity-0" : "opacity-100 delay-200"
                    }`}
                  >
                    {ind.title}
                  </span>

                  {/* Expanded: title + description */}
                  <span
                    id={`ind-desc-${i}`}
                    className={`absolute inset-x-6 bottom-6 block transition-[opacity,transform] duration-700 ease-out-expo ${
                      on ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-4 opacity-0"
                    }`}
                  >
                    <span className="block max-w-[16ch] text-[clamp(1.7rem,2.5vw,2.6rem)] font-medium leading-[1.02] tracking-[-0.035em]">
                      {ind.title}
                    </span>
                    <span className="mt-3 block max-w-[38ch] text-[15px] leading-[1.5] text-white/75">{ind.desc}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* ---------- Mobile / tablet: accordion ---------- */}
        <ul className="flex flex-col gap-2 lg:hidden">
          {INDUSTRIES.map((ind, i) => {
            const on = open === i;
            return (
              <li key={ind.title} className="ind-item overflow-hidden rounded-[6px] border border-line bg-card">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`ind-m-${i}`}
                  onClick={() => setOpen(on ? -1 : i)}
                  className="flex w-full items-center gap-4 p-3 text-left"
                >
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photoSrc(ind.photo, 160, 160)} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </span>
                  <span className="flex-1 text-[17px] font-medium leading-tight tracking-[-0.02em]">{ind.title}</span>
                  <span
                    aria-hidden
                    className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full transition-colors ${
                      on ? "bg-signal" : "bg-ink/[0.06]"
                    }`}
                  >
                    <span className="absolute h-px w-3 bg-ink" />
                    <span className={`absolute h-3 w-px bg-ink transition-transform duration-500 ${on ? "scale-y-0" : ""}`} />
                  </span>
                </button>
                <div
                  id={`ind-m-${i}`}
                  className="grid transition-[grid-template-rows] duration-700 ease-out-expo"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="px-3 pb-3">
                      <div className="aspect-[16/9] overflow-hidden rounded-[4px] bg-ink-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={photoSrc(ind.photo, 900, 506)} alt={PHOTOS[ind.photo].alt} className="h-full w-full object-cover" loading="lazy" />
                      </div>
                      <p className="mt-3 text-[15px] leading-[1.5] text-ink/75">{ind.desc}</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
