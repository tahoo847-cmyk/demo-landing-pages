"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "./ui";

const FLOW: { n: string; title: string; text: string; photo: PhotoKey }[] = [
  { n: "01", title: "Data processing", text: "Ingesting, preparing, and moving large datasets across storage and network fabric.", photo: "cable" },
  { n: "02", title: "Computational resources", text: "Accelerated compute allocated to the workloads that need it most.", photo: "aisle" },
  { n: "03", title: "Model training", text: "Sustained, high-density computing for training increasingly complex models.", photo: "glow" },
  { n: "04", title: "Deployment", text: "Moving trained models into production computing environments.", photo: "city" },
  { n: "05", title: "Inference", text: "Responsive infrastructure that serves models to applications and users.", photo: "fiber" },
];

export default function DataFlow() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const mods = gsap.utils.toArray<HTMLElement>(".ix-mod", section);
      if (prefersReducedMotion()) {
        mods.forEach((m) => (m.dataset.on = "1"));
        return;
      }
      gsap.fromTo(".df-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".df-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".df-fade", { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".df-copy", start: "top 82%", end: "top 50%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const light = (p: number) => mods.forEach((m, i) => (m.dataset.on = p >= (i + 0.35) / mods.length - 0.08 ? "1" : "0"));
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ".df-pin",
            start: "top top",
            end: "+=150%",
            pin: true,
            scrub: 0.8,
            onUpdate: (st) => light(st.progress),
          },
        });
        gsap.fromTo(".df-mods > li", { y: 50, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, ease: "power2.out", scrollTrigger: { trigger: ".df-mods", start: "top 98%", end: "top 70%", scrub: 0.6 } });
        tl.fromTo(".df-fill", { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "none" }, 0.05)
          .fromTo(".df-head", { left: "0%" }, { left: "100%", duration: 1, ease: "none" }, 0.05)
          .fromTo(".df-desc", { opacity: 0.25 }, { opacity: 1, stagger: 0.2, duration: 0.15, ease: "none" }, 0.1);
        return () => light(1);
      });
      mm.add("(max-width: 1023px)", () => {
        mods.forEach((m) =>
          ScrollTrigger.create({ trigger: m, start: "top 70%", onEnter: () => (m.dataset.on = "1"), onLeaveBack: () => (m.dataset.on = "0") })
        );
        gsap.fromTo(".df-vfill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".df-mods", start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="ai-ml" ref={root} aria-labelledby="df-title" className="relative bg-paper">
      <div className="df-pin relative lg:flex lg:h-[100svh] lg:min-h-[700px] lg:flex-col lg:justify-center">
        <div className="mx-auto w-full max-w-[1680px] px-5 py-[14vh] md:px-10 lg:py-0 lg:pt-[96px]">
          <div className="flex items-center justify-between border-t border-line pt-4">
            <SectionLabel>04 / Intelligent workloads</SectionLabel>
            <p className="label hidden text-mute sm:block">AI lifecycle · Infrastructure view</p>
          </div>
          <div className="df-copy mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:items-end lg:gap-6">
            <h2 id="df-title" className="df-title text-[clamp(2.4rem,4.6vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.052em] lg:col-span-6">
              <MaskLines lines={["From data", "to intelligence."]} cls="df-line" />
            </h2>
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="df-fade text-[clamp(14.5px,1.05vw,17px)] leading-[1.55] text-ink/75">
                Artificial intelligence and machine learning depend on computing environments capable of supporting
                increasingly complex workloads.
              </p>
              <p className="df-fade mt-4 text-[clamp(14.5px,1.05vw,17px)] leading-[1.55] text-ink/75">
                ZenG&apos;s infrastructure direction considers the complete AI lifecycle, from data processing and model
                training to inference, deployment, and future scaling.
              </p>
            </div>
          </div>

          {/* Optical channel (desktop) */}
          <div aria-hidden className="relative mt-10 hidden h-[14px] lg:block">
            <div className="ix-channel absolute inset-0 rounded-full border border-ink/15 bg-ink/[0.04]" />
            <div className="df-fill absolute inset-y-[4px] left-[6px] right-[6px] origin-left overflow-hidden rounded-full bg-signal/80">
              <span className="ix-pulse absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.85),transparent)]" />
            </div>
            <span className="df-head absolute top-1/2 h-[30px] w-[30px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,90,31,0.9)_0%,rgba(255,90,31,0.35)_35%,transparent_70%)]" />
            {FLOW.map((f, i) => (
              <span key={f.n} className="absolute top-full h-6 w-px bg-ink/25" style={{ left: `${((i + 0.5) / FLOW.length) * 100}%` }} />
            ))}
          </div>

          <ol className="df-mods relative mt-6 grid gap-3 pl-8 sm:grid-cols-2 sm:pl-0 lg:grid-cols-5">
            <span aria-hidden className="absolute bottom-0 left-[11px] top-0 w-px bg-ink/15 sm:hidden">
              <span className="df-vfill absolute inset-0 origin-top bg-signal" />
            </span>
            {FLOW.map((f) => (
              <li key={f.n} className="ix-mod relative overflow-hidden border border-white/10 bg-[linear-gradient(165deg,#272c34_0%,#15181d_55%,#0e1013_100%)] text-paper" data-on="0">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img src={photoSrc(f.photo, 640, 400)} alt={PHOTOS[f.photo].alt} loading="lazy" className="h-full w-full object-cover" />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0)_40%,rgba(14,16,19,0.85)_100%)]" />
                  <span className="label absolute left-3 top-3 text-[9.5px] text-white/75">M-{f.n}</span>
                  <span aria-hidden className="ix-led absolute right-3 top-3 h-[7px] w-[7px] rounded-full bg-white/25" />
                </div>
                <div className="p-4 pt-3">
                  <h3 className="text-[clamp(1.05rem,1.25vw,1.35rem)] font-medium tracking-[-0.025em]">{f.title}</h3>
                  <p className="df-desc mt-2 text-[13px] leading-[1.45] text-white/65">{f.text}</p>
                </div>
                {/* rail detail: machined edge */}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-[linear-gradient(90deg,#9aa4af,#4a5562,#9aa4af)] opacity-40" />
              </li>
            ))}
          </ol>
          <p className="label mt-5 text-[10px] text-mute">Infrastructure-focused view of the AI lifecycle. Illustrative imagery.</p>
        </div>
      </div>
    </section>
  );
}
