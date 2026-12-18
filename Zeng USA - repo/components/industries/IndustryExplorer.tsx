"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { MaskLines, PrimaryButton } from "@/components/infrastructure/ui";
import { Head, revealHead } from "./parts";

// Verified anchors on the Infrastructure page.
const SERVICES = {
  dc: ["Data Center Development", "data-centers"],
  aidc: ["AI Data Center Development", "data-centers"],
  gpu: ["GPU Computing Infrastructure", "gpu-computing"],
  hpc: ["High-Performance Computing", "high-performance-computing"],
  ai: ["AI & Machine Learning Infrastructure", "ai-ml"],
  pcn: ["Power, Cooling & Networking", "critical-systems"],
  scale: ["Scalable Computing Infrastructure", "scale"],
} as const;
type Svc = keyof typeof SERVICES;

const IND: { name: string; head: string; text: string; links: Svc[]; photo: PhotoKey; cta: string; href: string }[] = [
  {
    name: "AI Companies & Startups",
    head: "Intelligence at scale.",
    text: "Infrastructure planning for organizations developing artificial intelligence applications, exploring GPU computing, model training, inference, and future computational growth.",
    links: ["gpu", "ai", "scale"],
    photo: "glow",
    cta: "Explore AI Infrastructure",
    href: "/infrastructure#ai-ml",
  },
  {
    name: "Technology Companies",
    head: "Engineering innovation.",
    text: "Advanced computing infrastructure considerations for technology companies developing data-intensive applications, emerging technologies, and increasingly complex computational environments.",
    links: ["hpc", "gpu", "dc"],
    photo: "board",
    cta: "Explore Technology Infrastructure",
    href: "/infrastructure#high-performance-computing",
  },
  {
    name: "Large Enterprises",
    head: "Infrastructure for ambition.",
    text: "Scalable computing infrastructure strategies aligned with enterprise workloads, advanced analytics, evolving technology requirements, and long-term business objectives.",
    links: ["scale", "dc", "pcn"],
    photo: "city",
    cta: "Explore Enterprise Infrastructure",
    href: "/infrastructure#scale",
  },
  {
    name: "Cloud Computing Providers",
    head: "Built around capacity.",
    text: "Infrastructure planning that considers modular development, high-density computing environments, network connectivity, integrated critical systems, and evolving cloud-related workloads.",
    links: ["aidc", "scale", "pcn"],
    photo: "aisle",
    cta: "Explore Cloud Infrastructure",
    href: "/infrastructure#data-centers",
  },
  {
    name: "Machine Learning Companies",
    head: "Beyond the algorithm.",
    text: "Computing infrastructure considerations for machine learning development, model training, experimentation, inference, and deployment requirements.",
    links: ["gpu", "ai", "hpc"],
    photo: "cable",
    cta: "Explore Machine Learning Infrastructure",
    href: "/infrastructure#ai-ml",
  },
  {
    name: "Research & Development Organizations",
    head: "Expand the possibilities.",
    text: "High-performance computing infrastructure considerations for scientific research, advanced simulations, machine learning experimentation, and complex computational workloads.",
    links: ["hpc", "gpu", "scale"],
    photo: "lab",
    cta: "Explore Research Infrastructure",
    href: "/infrastructure#high-performance-computing",
  },
];

export default function IndustryExplorer() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const prev = useRef(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".ie-stage", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: ".ie-stage", start: "top 90%", end: "top 40%", scrub: 0.6 } });
    },
    { scope: root }
  );

  // Selection change: wipe the new image in from the travel direction, then restage the copy.
  useGSAP(
    () => {
      const i = active;
      const p = prev.current;
      prev.current = i;
      const layers = gsap.utils.toArray<HTMLElement>(".ie-layer", root.current);
      layers.forEach((l, k) => gsap.set(l, { zIndex: k === i ? 2 : k === p ? 1 : 0, autoAlpha: k === i || k === p ? 1 : 0 }));
      if (p === i || prefersReducedMotion()) {
        gsap.set(layers[i], { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" });
        return;
      }
      const dir = i > p ? 1 : -1;
      gsap.fromTo(
        layers[i],
        { clipPath: dir > 0 ? "polygon(100% 0%, 100% 0%, 85% 100%, 85% 100%)" : "polygon(15% 0%, 15% 0%, 0% 100%, 0% 100%)" },
        { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 0.95, ease: "expo.inOut", overwrite: true }
      );
      gsap.fromTo(layers[i].querySelector("img"), { scale: 1.2, xPercent: 7 * dir }, { scale: 1.04, xPercent: 0, duration: 1.3, ease: "expo.out", overwrite: true });
      gsap.to(layers[p].querySelector("img"), { xPercent: -9 * dir, scale: 1.1, duration: 0.95, ease: "expo.inOut", overwrite: true });
      gsap.fromTo(".ie-num", { yPercent: 105 * dir }, { yPercent: 0, duration: 0.7, ease: "power3.out", overwrite: true });
      gsap.fromTo(".ie-hl", { yPercent: 112 }, { yPercent: 0, duration: 0.85, ease: "power3.out", overwrite: true });
      gsap.fromTo(".ie-st", { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.6, delay: 0.15, ease: "power2.out", overwrite: true });
    },
    { scope: root, dependencies: [active] }
  );

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const map: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    let n = -1;
    if (e.key in map) n = (i + map[e.key] + IND.length) % IND.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = IND.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setActive(n);
    tabs.current[n]?.focus();
  };

  const cur = IND[active];

  return (
    <section id="explorer" ref={root} aria-labelledby="ie-title" className="relative bg-ink py-[14vh] text-paper md:py-[18vh]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.05] invert" />
      <div className="relative mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="06 / Explore the possibilities" meta="Six intended audiences · Select to explore" dark />
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="ie-title" className="text-[clamp(2.6rem,6vw,7rem)] font-medium leading-[0.92] tracking-[-0.056em] lg:col-span-7">
            <MaskLines lines={["Find your infrastructure", "direction."]} cls="ind-line" muted="text-white/45" />
          </h2>
          <p className="ind-fade max-w-[46ch] text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-white/65 lg:col-span-4 lg:col-start-9 lg:pb-3">
            Different organizations require different infrastructure considerations. Explore the computing requirements and
            infrastructure areas relevant to your organization&apos;s ambitions.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:mt-20 lg:grid-cols-12 lg:gap-10">
          {/* Selection rows (horizontal strip on small screens) */}
          <div
            role="tablist"
            aria-label="Industries"
            aria-orientation="vertical"
            className="ind-scroll -mx-5 flex gap-2 overflow-x-auto px-5 lg:col-span-5 lg:mx-0 lg:block lg:overflow-visible lg:border-t lg:border-white/12 lg:px-0"
          >
            {IND.map((d, i) => (
              <button
                key={d.name}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`ie-tab-${i}`}
                aria-selected={active === i}
                aria-controls="ie-panel"
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className="ie-row relative flex shrink-0 items-center gap-4 rounded-full border border-white/15 px-4 py-2.5 text-left aria-selected:border-signal lg:w-full lg:rounded-none lg:border-0 lg:border-b lg:border-white/12 lg:px-0 lg:py-5 lg:pl-6"
              >
                <span aria-hidden className="ie-bar absolute bottom-3 left-0 top-3 hidden w-[3px] bg-signal lg:block" />
                <span className="font-mono text-[11px] text-signal">0{i + 1}</span>
                <span className="ie-name whitespace-nowrap text-[14px] font-medium tracking-[-0.02em] lg:flex-1 lg:whitespace-normal lg:text-[clamp(1.35rem,2.1vw,2.3rem)] lg:leading-[1.05] lg:tracking-[-0.04em]">
                  {d.name}
                </span>
                <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" className="ie-arrow hidden shrink-0 text-white/40 lg:block">
                  <path d="M3 9h12M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </button>
            ))}
          </div>

          {/* Exhibition panel */}
          <div id="ie-panel" role="tabpanel" aria-labelledby={`ie-tab-${active}`} className="lg:col-span-7">
            <div className="ie-stage relative aspect-[16/10] overflow-hidden bg-ink-2">
              {IND.map((d, k) => (
                <div key={d.name} className="ie-layer absolute inset-0 overflow-hidden" style={k === 0 ? undefined : { visibility: "hidden" }}>
                  <img src={photoSrc(d.photo, 1500, 940)} alt={k === active ? PHOTOS[d.photo].alt : ""} loading="lazy" className="ind-photo h-full w-full object-cover" />
                </div>
              ))}
              <span aria-hidden className="ix-tick left-3 top-3 z-[3] text-signal" />
              <p className="label absolute bottom-3 right-3 z-[3] bg-ink/60 px-2 py-1 text-[9.5px] text-white/70">Illustrative photography</p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-[auto_1fr] md:gap-10">
              <span aria-hidden className="block h-[clamp(3.6rem,6vw,6rem)] overflow-hidden text-[clamp(3.6rem,6vw,6rem)] font-medium leading-none tracking-[-0.06em] text-signal">
                <span className="ie-num block">0{active + 1}</span>
              </span>
              <div>
                <p className="label text-[10px] text-white/50">
                  Industry 0{active + 1} — {cur.name}
                </p>
                <h3 className="mt-3 text-[clamp(1.9rem,3vw,3.2rem)] font-medium leading-[1] tracking-[-0.045em]">
                  <span className="ix-mask">
                    <span className="ie-hl">{cur.head}</span>
                  </span>
                </h3>
                <p className="ie-st mt-4 max-w-[52ch] text-[15px] leading-[1.6] text-white/65">{cur.text}</p>
                <p className="ie-st label mt-6 text-[10px] text-white/45">Relevant infrastructure</p>
                <ul className="mt-2 border-t border-white/12">
                  {cur.links.map((s) => (
                    <li key={s} className="ie-st border-b border-white/12">
                      <Link href={`/infrastructure#${SERVICES[s][1]}`} className="ind-focus group flex items-center justify-between gap-4 py-3 text-[15px]">
                        <span className="roll">
                          <span>{SERVICES[s][0]}</span>
                          <span aria-hidden>{SERVICES[s][0]}</span>
                        </span>
                        <span aria-hidden className="text-white/40 transition-colors duration-300 group-hover:text-signal">
                          ↗
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="ie-st mt-8">
                  <PrimaryButton href={cur.href} dark>
                    {cur.cta}
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="label mt-14 text-[10px] text-white/40">Intended audiences and prospective markets, not existing clients.</p>
      </div>
    </section>
  );
}
