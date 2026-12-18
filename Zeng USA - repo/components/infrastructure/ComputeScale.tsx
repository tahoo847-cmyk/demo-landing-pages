"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "./ui";

type Stage = { n: string; name: string; tags: string[]; photo?: PhotoKey; renders?: string[] };
const STAGES: Stage[] = [
  { n: "01", name: "Processor", tags: ["Silicon die", "Package substrate", "Memory proximity"], photo: "chip" },
  { n: "02", name: "Accelerator", tags: ["Accelerator board", "Power delivery", "High-speed interconnect"], photo: "board" },
  {
    n: "03",
    name: "Server",
    tags: ["Compute tray", "Liquid cold plates", "Network I/O"],
    renders: ["/images/infrastructure/server-exploded.webp", "/images/infrastructure/server-open.webp", "/images/infrastructure/server-closing.webp", "/images/infrastructure/server-assembled.webp"],
  },
  { n: "04", name: "Cluster", tags: ["High-density rack", "Shared power", "Rack-level fabric"], photo: "rack" },
  { n: "05", name: "Infrastructure", tags: ["Interconnected cluster", "Distributed fabric", "Facility systems"], photo: "array" },
];

function StageVisual({ s, i, mobile = false }: { s: Stage; i: number; mobile?: boolean }) {
  if (s.renders) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_55%_55%,#262b33_0%,#14171c_60%,#0e1013_100%)]">
        {(mobile ? s.renders.slice(-1) : s.renders).map((src, k) => (
          <img
            key={src}
            src={src}
            alt={k === s.renders!.length - 1 || mobile ? "Conceptual render of an accelerated server assembling" : ""}
            loading="lazy"
            className={`cs-r cs-r-${k} absolute inset-[8%] h-[84%] w-[84%] object-contain`}
          />
        ))}
        <span className="label absolute bottom-4 right-4 text-[9.5px] text-white/40">Rendered concept</span>
      </div>
    );
  }
  return (
    <img
      src={photoSrc(s.photo!, mobile ? 900 : 1700, mobile ? 700 : 1150)}
      alt={PHOTOS[s.photo!].alt}
      loading="lazy"
      className={`${mobile ? "" : `cs-img-${i}`} absolute inset-0 h-full w-full object-cover`}
    />
  );
}

export default function ComputeScale() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const section = root.current!;
      const mm = gsap.matchMedia();

      gsap.fromTo(".cs-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 80%", end: "top 30%", scrub: 0.7 } });

      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        const shots = gsap.utils.toArray<HTMLElement>(".cs-shot", section);
        const caps = gsap.utils.toArray<HTMLElement>(".cs-cap", section);
        const segs = gsap.utils.toArray<HTMLElement>(".cs-seg", section);
        const names = gsap.utils.toArray<HTMLElement>(".cs-name", section);

        gsap.set(shots, { clipPath: "inset(50% 50% 50% 50%)" });
        gsap.set(shots[0], { clipPath: "inset(0% 0% 0% 0%)" });
        gsap.set(caps, { autoAlpha: 0, y: 18 });
        gsap.set(caps[0], { autoAlpha: 1, y: 0 });
        gsap.set(segs, { scaleX: 0 });
        gsap.set(names, { opacity: 0.35 });
        gsap.set(names[0], { opacity: 1 });
        gsap.set(".cs-r-1, .cs-r-2, .cs-r-3", { opacity: 0 });

        const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
        // Stage 01 opens as a macro: the processor sits close, then eases back.
        tl.fromTo(".cs-img-0", { scale: 1.55 }, { scale: 1.1, duration: 1.2, ease: "power1.out" }, 0);
        tl.to(segs[0], { scaleX: 1, duration: 1.2, ease: "none" }, 0);

        for (let k = 1; k < STAGES.length; k++) {
          const at = 1.2 + (k - 1) * 1.6;
          // Zoom out: the current scale recedes into the frame...
          tl.to(shots[k - 1], { scale: 0.72, opacity: 0.25, duration: 0.9 }, at);
          // ...while the next, larger context opens around it from the centre.
          tl.fromTo(shots[k], { clipPath: "inset(36% 34% 36% 34%)", scale: 1.0 }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, immediateRender: false }, at + 0.05);
          const img = section.querySelector(`.cs-img-${k}`);
          if (img) tl.fromTo(img, { scale: 1.45 }, { scale: 1.06, duration: 1.5, ease: "power2.out", immediateRender: false }, at + 0.05);
          tl.to(caps[k - 1], { autoAlpha: 0, y: -14, duration: 0.35 }, at);
          tl.fromTo(caps[k], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, immediateRender: false }, at + 0.45);
          tl.to(names[k - 1], { opacity: 0.35, duration: 0.3 }, at + 0.2);
          tl.to(names[k], { opacity: 1, duration: 0.3 }, at + 0.2);
          tl.to(segs[k], { scaleX: 1, duration: 1.6, ease: "none" }, at);
        }
        // Stage 03: the server assembles (exploded → closed) inside its frame.
        const s3 = 1.2 + 1 * 1.6 + 0.5;
        tl.to(".cs-r-1", { opacity: 1, duration: 0.3 }, s3 + 0.1)
          .to(".cs-r-0", { opacity: 0, duration: 0.3 }, s3 + 0.2)
          .to(".cs-r-2", { opacity: 1, duration: 0.3 }, s3 + 0.45)
          .to(".cs-r-1", { opacity: 0, duration: 0.3 }, s3 + 0.55)
          .to(".cs-r-3", { opacity: 1, duration: 0.3 }, s3 + 0.8)
          .to(".cs-r-2", { opacity: 0, duration: 0.3 }, s3 + 0.9);
        tl.to({}, { duration: 0.5 });

        gsap.timeline({
          scrollTrigger: {
            trigger: ".cs-pin",
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * 3.2)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        }).add(tl);
        return () => {
          delete section.dataset.mode;
        };
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".cs-m").forEach((el) =>
          gsap.fromTo(el, { clipPath: "inset(14% 14% 14% 14%)", opacity: 0.4 }, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.6 } })
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="compute" ref={root} aria-labelledby="cs-title" className="relative bg-ink text-paper">
      <span id="gpu-computing" className="absolute top-0" aria-hidden />
      <span id="high-performance-computing" className="absolute top-0" aria-hidden />
      <div className="cs-pin relative overflow-hidden lg:h-[100svh] lg:min-h-[680px]">
        <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.06] invert" />
        <div className="relative mx-auto grid h-full max-w-[1680px] gap-10 px-5 py-[12vh] md:px-10 lg:grid-cols-12 lg:gap-8 lg:py-0">
          {/* Copy */}
          <div className="flex flex-col lg:col-span-4 lg:h-full lg:pb-[12vh] lg:pt-[118px]">
            <div className="flex items-center justify-between border-t border-white/15 pt-4">
              <SectionLabel>03 / Computational power</SectionLabel>
              <p className="label hidden text-white/45 xl:block">Signature sequence</p>
            </div>
            <h2 id="cs-title" className="mt-7 text-[clamp(2.3rem,3.9vw,4.7rem)] font-medium leading-[0.94] tracking-[-0.05em]">
              <MaskLines lines={["Beyond conventional", "computing."]} cls="cs-line" muted="text-white/45" />
            </h2>
            <div className="mt-7 grid gap-5 lg:mt-auto">
              <div>
                <p className="label text-[10px] text-signal">GPU computing infrastructure</p>
                <p className="mt-2 max-w-[46ch] text-[14.5px] leading-[1.5] text-white/70">
                  ZenG&apos;s GPU infrastructure focus addresses the increasing computational requirements of artificial
                  intelligence, model training, inference, and parallel processing.
                </p>
              </div>
              <div>
                <p className="label text-[10px] text-signal">High-performance computing</p>
                <p className="mt-2 max-w-[46ch] text-[14.5px] leading-[1.5] text-white/70">
                  Our high-performance computing direction focuses on infrastructure designed around complex computational
                  workloads, large-scale data processing, scientific research, and advanced simulations.
                </p>
              </div>
            </div>
            {/* Stage progress */}
            <div className="mt-8 hidden gap-2 lg:flex" aria-hidden>
              {STAGES.map((s) => (
                <div key={s.n} className="min-w-0 flex-1">
                  <div className="relative h-[2px] bg-white/12">
                    <span className="cs-seg absolute inset-0 origin-left bg-signal" />
                  </div>
                  <p className="cs-name label mt-2.5 truncate text-[9.5px]">
                    {s.n} {s.name}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual (desktop pinned) */}
          <div className="relative hidden lg:col-span-8 lg:block lg:h-full lg:pb-[10vh] lg:pt-[118px]">
            <div className="relative h-full overflow-hidden bg-ink-2">
              {STAGES.map((s, i) => (
                <div key={s.n} className="cs-shot absolute inset-0 overflow-hidden" style={{ zIndex: i }}>
                  <StageVisual s={s} i={i} />
                  <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.35)_0%,rgba(14,16,19,0)_30%,rgba(14,16,19,0)_62%,rgba(14,16,19,0.75)_100%)]" />
                </div>
              ))}
              {/* Captions */}
              <div className="pointer-events-none absolute inset-x-6 bottom-6 z-10">
                {STAGES.map((s) => (
                  <div key={s.n} className="cs-cap absolute bottom-0 left-0 right-0">
                    <p className="flex items-baseline gap-4">
                      <span className="font-mono text-[13px] text-signal">Stage {s.n}</span>
                      <span className="text-[clamp(2rem,3.4vw,3.8rem)] font-medium leading-none tracking-[-0.045em]">{s.name}</span>
                    </p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {s.tags.map((t) => (
                        <li key={t} className="label rounded-full border border-white/25 bg-ink/40 px-3 py-1.5 text-[9.5px] text-white/80 backdrop-blur-sm">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <span aria-hidden className="ix-tick left-3 top-3 z-10 text-signal" />
              <span aria-hidden className="ix-tick right-3 top-3 z-10 text-signal" />
              <p className="label absolute right-5 top-5 z-10 text-[9.5px] text-white/50">Scale ↗ increasing</p>
            </div>
          </div>

          {/* Tablet / mobile: stages as a sequence */}
          <ol className="grid gap-4 sm:grid-cols-2 lg:hidden">
            {STAGES.map((s, i) => (
              <li key={s.n} className={`cs-m ${i === STAGES.length - 1 ? "sm:col-span-2" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-ink-2">
                  <StageVisual s={s} i={i} mobile />
                </div>
                <p className="mt-3 flex items-baseline gap-3">
                  <span className="font-mono text-[11px] text-signal">{s.n}</span>
                  <span className="text-[1.4rem] font-medium tracking-[-0.03em]">{s.name}</span>
                </p>
                <p className="label mt-1.5 text-[9.5px] text-white/55">{s.tags.join(" · ")}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
