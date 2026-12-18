"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel, MaskLines } from "./ui";

export const AREAS: { n: string; title: string; text: string; anchor: string; photo: PhotoKey }[] = [
  { n: "01", title: "AI Data Center Development", text: "Physical environments designed around artificial intelligence and advanced computing.", anchor: "data-centers", photo: "aerial" },
  { n: "02", title: "GPU Computing Infrastructure", text: "Accelerated computing for model training, inference, and parallel processing.", anchor: "gpu-computing", photo: "chip" },
  { n: "03", title: "High-Performance Computing", text: "Infrastructure for complex computational workloads and advanced simulation.", anchor: "high-performance-computing", photo: "array" },
  { n: "04", title: "AI & Machine Learning Infrastructure", text: "Computing environments that consider the complete AI lifecycle.", anchor: "ai-ml", photo: "board" },
  { n: "05", title: "Power, Cooling & Networking", text: "The critical systems behind high-density computing environments.", anchor: "critical-systems", photo: "substation" },
  { n: "06", title: "Scalable Computing Infrastructure", text: "Modular planning that leaves room for future growth.", anchor: "scale", photo: "floor" },
];

export default function Ecosystem() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const tiles = gsap.utils.toArray<HTMLElement>(".ix-tile", section);
      if (prefersReducedMotion()) {
        tiles.forEach((t) => (t.dataset.on = "1"));
        return;
      }
      gsap.fromTo(".ec-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ec-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".ec-fade", { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".ec-copy", start: "top 80%", end: "top 45%", scrub: 0.6 } });

      // Tiles open through geometric masks, staggered across the grid.
      tiles.forEach((t, i) => {
        gsap.fromTo(
          t,
          { clipPath: "inset(12% 12% 12% 12% round 36px)", opacity: 0.4 },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: t, start: `top ${96 - (i % 3) * 4}%`, end: "top 58%", scrub: 0.7 },
          }
        );
        gsap.fromTo(t.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // The orange signal travels the ecosystem and lights each area in turn.
      const bars = gsap.utils.toArray<HTMLElement>(".ec-bar", section);
      gsap.set(bars, { scaleX: 0 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".ec-grid",
          start: "top 62%",
          end: "bottom 62%",
          scrub: 0.8,
          onUpdate: (st) => {
            const k = Math.min(tiles.length - 1, Math.floor(st.progress * tiles.length + 0.05));
            tiles.forEach((t, i) => (t.dataset.on = st.progress > 0.02 && i <= k ? "1" : "0"));
          },
        },
      });
      bars.forEach((b, i) => tl.to(b, { scaleX: 1, duration: 1, ease: "none" }, i));
      tl.fromTo(".ec-bus", { scaleY: 0 }, { scaleY: 1, duration: tiles.length, ease: "none" }, 0);
    },
    { scope: root }
  );

  return (
    <section id="ecosystem" ref={root} aria-labelledby="ec-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>01 / Infrastructure ecosystem</SectionLabel>
          <p className="label hidden text-mute sm:block">Six interconnected areas</p>
        </div>

        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-12 lg:gap-6">
          <div className="ec-copy lg:col-span-4">
            <div className="lg:sticky lg:top-[120px]">
              <h2 id="ec-title" className="ec-title text-[clamp(2.4rem,4.6vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.052em]">
                <MaskLines lines={["Complex systems.", "One connected foundation."]} cls="ec-line" />
              </h2>
              <p className="ec-fade mt-8 max-w-[44ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
                The next generation of artificial intelligence requires more than computing power. It requires a coordinated
                infrastructure ecosystem where advanced hardware, power, cooling, networking, and scalability work together.
              </p>
              <p className="ec-fade mt-5 max-w-[44ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
                ZenG&apos;s infrastructure focus is built around six interconnected areas, addressing the evolving requirements of
                modern technology organizations.
              </p>
              <ol className="ec-fade mt-10 hidden border-t border-line lg:block">
                {AREAS.map((a) => (
                  <li key={a.n} className="border-b border-line">
                    <a
                      href={`#${a.anchor}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(`#${a.anchor}`);
                      }}
                      className="group flex items-center gap-4 py-3 text-[14px] font-medium"
                    >
                      <span className="font-mono text-[11px] text-signal">{a.n}</span>
                      <span className="roll">
                        <span>{a.title}</span>
                        <span aria-hidden>{a.title}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="ec-grid relative lg:col-span-8">
            {/* Signal bus running through the grid */}
            <span aria-hidden className="ec-bus absolute -left-3 bottom-0 top-0 hidden w-px origin-top bg-signal/70 md:block" />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 lg:pb-24">
              {AREAS.map((a, i) => (
                <li key={a.n} className={i % 3 === 1 ? "lg:translate-y-12" : i % 3 === 2 ? "lg:translate-y-24" : ""}>
                  <a
                    href={`#${a.anchor}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToTarget(`#${a.anchor}`);
                    }}
                    className="ix-tile group relative block aspect-[4/5] overflow-hidden bg-ink text-paper outline-offset-4"
                    data-on="0"
                  >
                    <img src={photoSrc(a.photo, 720, 900)} alt={PHOTOS[a.photo].alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.55)_0%,rgba(14,16,19,0)_30%,rgba(14,16,19,0)_45%,rgba(14,16,19,0.88)_100%)]" />
                    <span aria-hidden className="absolute left-0 right-0 top-0 h-[2px] bg-white/15">
                      <span className="ec-bar absolute inset-0 origin-left bg-signal" />
                    </span>
                    <span className="absolute left-4 top-4 flex items-center gap-3">
                      <span className="ix-num grid h-8 w-8 place-items-center bg-paper font-mono text-[11px] text-ink">{a.n}</span>
                      <span className="label text-[9.5px] text-white/70">Focus area</span>
                    </span>
                    <span aria-hidden className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/30 transition-colors duration-500 group-hover:border-signal group-hover:bg-signal group-hover:text-ink">
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                        <path d="M7 1v12M1.5 7.5 7 13l5.5-5.5" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                    <span className="absolute inset-x-4 bottom-4 block">
                      <span className="block text-[clamp(1.15rem,1.45vw,1.6rem)] font-medium leading-[1.08] tracking-[-0.03em]">{a.title}</span>
                      <span className="mt-2 block max-w-[34ch] text-[13px] leading-[1.45] text-white/70">{a.text}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
