"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "@/components/infrastructure/ui";

const AUDIENCES: { title: string; tag: string; text: string; photo: PhotoKey }[] = [
  {
    title: "AI & Technology Companies",
    tag: "AI development · GPU computing",
    text: "Infrastructure planning centered on the evolving requirements of artificial intelligence development, GPU computing, model training, and technology innovation.",
    photo: "glow",
  },
  {
    title: "Enterprise Organizations",
    tag: "Advanced computing · Data at scale",
    text: "A considered infrastructure direction for organizations exploring advanced computing, large-scale data processing, and technology-driven growth.",
    photo: "city",
  },
  {
    title: "Cloud Computing Providers",
    tag: "Scalability · Workload distribution",
    text: "Infrastructure considerations for scalable computing environments, connectivity, workload distribution, and evolving cloud-related requirements.",
    photo: "aisle",
  },
  {
    title: "Research & Development Organizations",
    tag: "Simulation · Complex workloads",
    text: "Computing infrastructure planning aligned with scientific research, advanced simulations, machine learning, and complex computational workloads.",
    photo: "lab",
  },
];

export default function BusinessAlignment() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const cur = useRef(0);

  useGSAP(
    () => {
      const section = root.current!;
      const layers = gsap.utils.toArray<HTMLElement>(".ba-layer", section);
      const blocks = gsap.utils.toArray<HTMLElement>(".ba-block", section);
      const reduce = prefersReducedMotion();
      gsap.set(layers, { clipPath: "inset(0% 0% 0% 0%)", zIndex: (i: number) => (i === 0 ? 2 : 0) });

      const activate = (i: number) => {
        if (i === cur.current) return;
        const prev = cur.current;
        cur.current = i;
        setActive(i);
        layers.forEach((l, k) => gsap.set(l, { zIndex: k === i ? 2 : k === prev ? 1 : 0 }));
        if (reduce) return;
        const dir = i > prev ? 1 : -1;
        // A shutter rises (or falls) across the image in three bands.
        gsap.fromTo(
          layers[i],
          { clipPath: dir > 0 ? "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)" : "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" },
          { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1, ease: "expo.inOut" }
        );
        gsap.fromTo(layers[i].querySelector("img"), { scale: 1.2, yPercent: 6 * dir }, { scale: 1.04, yPercent: 0, duration: 1.4, ease: "expo.out" });
        gsap.fromTo(".ba-tag", { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "power3.out", delay: 0.3 });
      };

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        blocks.forEach((b, i) =>
          ScrollTrigger.create({ trigger: b, start: "top 55%", end: "bottom 55%", onToggle: (st) => st.isActive && activate(i) })
        );
        if (!reduce) {
          gsap.fromTo(".ba-prog", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".ba-list", start: "top 55%", end: "bottom 55%", scrub: 0.5 } });
          blocks.forEach((b) =>
            gsap.fromTo(b.querySelectorAll(".ba-in"), { opacity: 0.15, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: b, start: "top 80%", end: "top 50%", scrub: 0.6 } })
          );
        }
      });
      mm.add("(max-width: 1023px)", () => {
        if (reduce) return;
        gsap.utils.toArray<HTMLElement>(".ba-m-img").forEach((el) =>
          gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.6 } })
        );
      });
      if (!reduce) {
        gsap.fromTo(".ba-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ba-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
        gsap.fromTo(".ba-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".ba-head", start: "top 80%", end: "top 45%", scrub: 0.6 } });
      }
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="alignment" ref={root} aria-labelledby="ba-title" className="relative bg-ink py-[14vh] text-paper md:py-[18vh]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.05] invert" />
      <div className="relative mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ba-head">
          <div className="flex items-center justify-between border-t border-white/15 pt-4">
            <SectionLabel>04 / Business alignment</SectionLabel>
            <p className="label hidden text-white/45 sm:block">Intended audiences</p>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
            <h2 id="ba-title" className="ba-title text-[clamp(2.6rem,5.6vw,6.6rem)] font-medium leading-[0.92] tracking-[-0.056em] lg:col-span-7">
              <MaskLines lines={["Different ambitions.", "Considered solutions."]} cls="ba-line" muted="text-white/45" />
            </h2>
            <div className="lg:col-span-4 lg:col-start-9 lg:pb-3">
              <p className="ba-fade text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-white/70">
                No two organizations have identical infrastructure requirements. ZenG&apos;s approach considers the distinct
                objectives, workloads, and future ambitions of each business.
              </p>
              <p className="ba-fade mt-4 text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-white/70">
                From emerging AI companies to enterprise organizations and research institutions, our focus is on developing
                infrastructure strategies aligned with the requirements of advanced computing.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 md:mt-24 lg:grid-cols-12 lg:gap-6">
          {/* Sticky cinematic image (desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-[12vh] h-[76vh] overflow-hidden bg-ink-2">
              {AUDIENCES.map((a, i) => (
                <div key={a.title} className="ba-layer absolute inset-0 overflow-hidden">
                  <img src={photoSrc(a.photo, 1400, 1500)} alt={i === active ? PHOTOS[a.photo].alt : ""} loading="lazy" className="oa-photo h-full w-full object-cover" />
                </div>
              ))}
              <span aria-hidden className="absolute inset-0 z-[3] bg-[linear-gradient(180deg,rgba(14,16,19,0)_55%,rgba(14,16,19,0.75)_100%)]" />
              <div className="absolute inset-x-5 bottom-5 z-[4] flex items-end justify-between gap-4">
                <span className="block overflow-hidden">
                  <span className="ba-tag label block text-[10px] text-signal">{AUDIENCES[active].tag}</span>
                </span>
                <span className="label text-[10px] text-white/60">0{active + 1} / 04</span>
              </div>
              <span aria-hidden className="ix-tick left-3 top-3 z-[4] text-signal" />
            </div>
          </div>

          {/* Audience sequence */}
          <ol className="ba-list relative lg:col-span-5 lg:col-start-8">
            <span aria-hidden className="absolute -left-6 bottom-0 top-0 hidden w-px bg-white/12 lg:block">
              <span className="ba-prog absolute inset-0 origin-top bg-signal" />
            </span>
            {AUDIENCES.map((a, i) => (
              <li key={a.title} className="ba-block flex flex-col justify-center border-t border-white/12 py-12 lg:min-h-[64vh] lg:py-0">
                <div className="ba-m-img relative mb-7 aspect-[4/3] overflow-hidden bg-ink-2 lg:hidden">
                  <img src={photoSrc(a.photo, 900, 675)} alt={PHOTOS[a.photo].alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
                </div>
                <p className={`ba-in font-mono text-[12px] transition-colors duration-500 ${active === i ? "text-signal" : "text-white/40"} max-lg:text-signal`}>0{i + 1}</p>
                <h3 className="ba-in mt-3 text-[clamp(2rem,3.4vw,3.8rem)] font-medium leading-[0.98] tracking-[-0.045em]">{a.title}</h3>
                <p className="ba-in label mt-4 text-[10px] text-white/50">{a.tag}</p>
                <p className="ba-in mt-5 max-w-[44ch] text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-white/70">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <p className="label mt-12 text-[10px] text-white/40">Intended audiences, not existing clients. Illustrative photography.</p>
      </div>
    </section>
  );
}
