"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { revealHead } from "@/lib/anim";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/photos";
import SectionHead from "@/components/ui/SectionHead";
import { ArrowUpRight } from "@/components/Nav";

type Service = {
  title: string;
  desc: string;
  photo: PhotoKey;
  variant: "photo" | "graphite" | "signal";
  cell: string; // grid placement
  speed: number; // parallax factor
};

export const SERVICES: Service[] = [
  {
    title: "AI Data Center Development",
    desc: "Purpose-built facilities planned around high-density compute — from site selection and design through to development.",
    photo: "aerial",
    variant: "photo",
    cell: "md:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[420px] md:min-h-[460px] lg:min-h-0",
    speed: 0,
  },
  {
    title: "GPU Computing Infrastructure",
    desc: "Environments designed for dense accelerator clusters and the power and thermal loads they bring.",
    photo: "board",
    variant: "photo",
    cell: "lg:col-span-5",
    speed: -1,
  },
  {
    title: "High-Performance Computing",
    desc: "Infrastructure for compute-intensive workloads that demand sustained throughput and low latency.",
    photo: "array",
    variant: "graphite",
    cell: "lg:col-span-3",
    speed: 1,
  },
  {
    title: "AI & Machine Learning Infrastructure",
    desc: "Foundations for training and inference at scale, shaped around how AI teams build and ship models.",
    photo: "glow",
    variant: "photo",
    cell: "lg:col-span-2 lg:row-span-2",
    speed: -1.4,
  },
  {
    title: "Power, Cooling & Networking",
    desc: "The critical systems behind every rack: reliable power, efficient thermal management and high-bandwidth connectivity.",
    photo: "substation",
    variant: "photo",
    cell: "lg:col-span-4",
    speed: 0.6,
  },
  {
    title: "Scalable Computing Infrastructure",
    desc: "Modular capacity planned to grow in phases as computing demand evolves.",
    photo: "hall",
    variant: "signal",
    cell: "md:col-span-2 lg:col-span-6",
    speed: 1.2,
  },
];

export default function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        gsap.utils.toArray<HTMLElement>(".svc-cell").forEach((cell) => {
          const card = cell.querySelector(".svc")!;
          const speed = Number(cell.dataset.speed);
          // Tile expansion: each card opens out of an inset rounded frame as it enters.
          gsap.fromTo(
            card,
            { clipPath: "inset(9% 9% 9% 9% round 28px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 6px)",
              ease: "power2.out",
              scrollTrigger: { trigger: cell, start: "top 96%", end: "top 52%", scrub: 0.6 },
            }
          );
          gsap.fromTo(
            cell.querySelector(".svc-img"),
            { scale: 1.32 },
            { scale: 1.04, ease: "none", scrollTrigger: { trigger: cell, start: "top bottom", end: "bottom top", scrub: true } }
          );
          // Staggered parallax between grid elements.
          if (speed)
            gsap.fromTo(
              cell,
              { y: speed * 14 },
              {
                y: speed * -14,
                ease: "none",
                scrollTrigger: { trigger: ".svc-grid", start: "top bottom", end: "bottom top", scrub: true },
              }
            );
        });
      });
      mm.add("(max-width: 767px)", () => {
        gsap.utils.toArray<HTMLElement>(".svc").forEach((card) =>
          gsap.fromTo(
            card,
            { clipPath: "inset(6% 6% 6% 6% round 20px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 6px)",
              ease: "power2.out",
              scrollTrigger: { trigger: card, start: "top 95%", end: "top 60%", scrub: 0.6 },
            }
          )
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="infrastructure" ref={root} aria-labelledby="services-title" className="relative py-[12vh] md:py-[14vh]">
      <SectionHead
        id="services-title"
        label="What we build"
        index="03 / Infrastructure"
        lines={["Infrastructure Designed", "for the AI Era."]}
        accent="Era."
        description="Developing the essential infrastructure that supports advanced computing, artificial intelligence and next-generation technology."
      />

      <ul className="svc-grid mx-auto mt-12 grid max-w-[1680px] grid-cols-1 gap-3 px-5 md:mt-16 md:grid-cols-2 md:px-10 lg:auto-rows-[clamp(230px,20vw,330px)] lg:grid-cols-12">
        {SERVICES.map((s, i) => (
          <li key={s.title} className={`svc-cell relative min-h-[320px] lg:min-h-0 ${s.cell}`} data-speed={s.speed}>
            <ServiceCard s={s} index={i} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ServiceCard({ s, index }: { s: Service; index: number }) {
  const signal = s.variant === "signal";
  const graphite = s.variant === "graphite";
  const photo = s.variant === "photo";

  return (
    <article
      tabIndex={0}
      aria-labelledby={`svc-${index}`}
      className={`svc group absolute inset-0 overflow-hidden rounded-[6px] outline-offset-4 ${
        signal ? "bg-signal text-ink" : graphite ? "bg-ink-2 text-paper" : "bg-ink-2 text-paper"
      }`}
    >
      {photo ? (
        <>
          <div className="absolute inset-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc(s.photo, 1400)}
              alt={PHOTOS[s.photo].alt}
              loading="lazy"
              className="svc-img h-full w-full object-cover transition-[filter] duration-700 group-hover:brightness-[0.8]"
            />
          </div>
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(0deg,rgba(14,16,19,0.88)_0%,rgba(14,16,19,0.35)_45%,rgba(14,16,19,0.05)_100%)]"
          />
        </>
      ) : (
        // Solid tiles carry the photo inside a brand shape, echoing the hero grid.
        <div
          aria-hidden
          className={`absolute overflow-hidden ${
            signal
              ? "right-5 top-5 aspect-square w-[34%] max-w-[190px] rounded-full md:right-6 md:top-6"
              : "right-5 top-5 aspect-square w-[42%] max-w-[150px] rounded-t-full md:right-6 md:top-6"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc(s.photo, 500, 500)} alt="" loading="lazy" className="svc-img h-full w-full object-cover" />
        </div>
      )}

      <div className="relative flex h-full flex-col justify-between p-5 md:p-6">
        <div className="flex items-start justify-between gap-4">
          <span className={`label ${signal ? "text-ink/70" : "text-white/70"}`}>{String(index + 1).padStart(2, "0")}</span>
          {photo && (
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/25 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:border-signal group-hover:bg-signal group-hover:text-ink">
              <ArrowUpRight />
            </span>
          )}
        </div>
        <div>
          <h3
            id={`svc-${index}`}
            className={`max-w-[18ch] font-medium leading-[1.02] tracking-[-0.03em] ${
              index === 0 ? "text-[clamp(1.7rem,2.6vw,2.7rem)]" : "text-[clamp(1.1rem,1.6vw,1.65rem)] hyphens-auto [overflow-wrap:break-word]"
            }`}
          >
            {s.title}
          </h3>
          <div className="svc-desc">
            <div className="overflow-hidden">
              <p className={`max-w-[42ch] pt-3 text-[14px] leading-[1.5] ${signal ? "text-ink/75" : "text-white/75"}`}>
                {s.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
