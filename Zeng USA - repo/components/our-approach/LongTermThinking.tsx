"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "@/components/infrastructure/ui";

const PHASES: { n: string; title: string; text: string; photo: PhotoKey; scale: string }[] = [
  { n: "01", title: "Foundation", text: "Establish an infrastructure direction aligned with present computing requirements and business objectives.", photo: "rack", scale: "One cabinet" },
  { n: "02", title: "Expansion", text: "Consider additional computing resources, infrastructure capacity, and technical requirements as organizational needs evolve.", photo: "floor", scale: "A row" },
  { n: "03", title: "Evolution", text: "Plan for adaptability and future technological developments within an evolving computing environment.", photo: "hall", scale: "An environment" },
];

// Flex weights per phase: each phase in turn becomes the dominant panel.
const WEIGHTS = [
  [3.2, 1, 0.7],
  [1, 3.2, 0.7],
  [0.55, 1, 3.6],
];

export default function LongTermThinking() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const section = root.current!;
      gsap.fromTo(".lt-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".lt-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".lt-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".lt-head", start: "top 80%", end: "top 45%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".lt-panel", section);
        const copies = gsap.utils.toArray<HTMLElement>(".lt-copy", section);
        panels.forEach((p, i) => gsap.set(p, { flexGrow: WEIGHTS[0][i] }));
        gsap.set(copies, { autoAlpha: 0, y: 24 });
        gsap.set(copies[0], { autoAlpha: 1, y: 0 });
        gsap.set(".lt-shade", { opacity: (i: number) => (i === 0 ? 0 : 0.55) });
        gsap.set(".lt-vrule", { scaleY: 0 });

        // Panels open from thin slits as the section arrives.
        gsap.fromTo(".lt-panel .lt-frame", { clipPath: "inset(0% 50% 0% 50%)" }, { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.1, ease: "power3.inOut", scrollTrigger: { trigger: ".lt-stage", start: "top 85%", end: "top 25%", scrub: 0.6 } });

        const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
        tl.to({}, { duration: 0.4 });
        tl.to(".lt-vrule", { scaleY: 1, duration: 0.5, stagger: 0.1 }, 0);
        [1, 2].forEach((k) => {
          const at = 0.4 + (k - 1) * 1.6;
          panels.forEach((p, i) => tl.to(p, { flexGrow: WEIGHTS[k][i] }, at));
          tl.to(".lt-shade", { opacity: (i: number) => (i === k ? 0 : 0.55), duration: 0.6 }, at + 0.2);
          tl.to(".lt-panel img", { scale: (i: number) => (i === k ? 1.02 : 1.14) }, at);
          tl.to(copies[k - 1], { autoAlpha: 0, y: -20, duration: 0.35 }, at);
          tl.fromTo(copies[k], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.5, immediateRender: false }, at + 0.45);
          tl.to(".lt-count", { yPercent: (-100 / 3) * k, duration: 0.6 }, at + 0.2);
          tl.to({}, { duration: 0.6 }, at + 1);
        });
        tl.fromTo(".lt-fill", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration(), immediateRender: false }, 0);

        gsap.timeline({ scrollTrigger: { trigger: ".lt-stage", start: "top 13%", end: "+=170%", pin: true, pinSpacing: true, scrub: 0.8 } }).add(tl);
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".lt-m").forEach((el, i) =>
          gsap.fromTo(el.querySelector(".lt-m-img"), { clipPath: `inset(0% ${70 - i * 20}% 0% 0%)` }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", end: "top 50%", scrub: 0.6 } })
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="long-term" ref={root} aria-labelledby="lt-title" className="relative bg-paper-2">
      <div className="lt-pin relative mx-auto max-w-[1680px] px-5 py-[14vh] md:px-10 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-[110px]">
        <div className="lt-head">
          <div className="flex items-center justify-between border-t border-line pt-4">
            <SectionLabel>05 / Long-term thinking</SectionLabel>
            <p className="label hidden text-mute sm:block">Foundation → Expansion → Evolution</p>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-6">
            <h2 id="lt-title" className="lt-title text-[clamp(2.4rem,4.8vw,5.6rem)] font-medium leading-[0.92] tracking-[-0.055em] lg:col-span-7">
              <MaskLines lines={["Think beyond today.", "Plan for what's next."]} cls="lt-line" />
            </h2>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="lt-fade text-[clamp(14.5px,1.05vw,16.5px)] leading-[1.55] text-ink/75">
                Artificial intelligence and advanced computing continue to evolve. Infrastructure planning must consider changing
                workloads, emerging technologies, and future business requirements.
              </p>
              <p className="lt-fade mt-3 text-[clamp(14.5px,1.05vw,16.5px)] leading-[1.55] text-ink/75">
                ZenG&apos;s long-term approach emphasizes adaptability, scalability, and thoughtful infrastructure development for the
                evolving needs of the United States technology market.
              </p>
            </div>
          </div>
        </div>

        {/* Desktop: expanding panels */}
        <div className="lt-stage mt-10 hidden lg:block">
          <div className="flex h-[44vh] min-h-[300px] gap-3">
            {PHASES.map((p, i) => (
              <figure key={p.n} className="lt-panel oa-panel relative" style={{ flexGrow: WEIGHTS[0][i] }}>
                <div className="lt-frame relative h-full overflow-hidden bg-ink-2">
                  <img src={photoSrc(p.photo, 1600, 900)} alt={PHOTOS[p.photo].alt} loading="lazy" className="oa-photo h-full w-full scale-[1.14] object-cover" />
                  <span aria-hidden className="lt-shade absolute inset-0 bg-paper-2" />
                  <figcaption className="label absolute left-3 top-3 whitespace-nowrap bg-paper px-2 py-1 text-[9.5px] text-ink">
                    {p.n} · {p.scale}
                  </figcaption>
                </div>
                {i > 0 && <span aria-hidden className="lt-vrule absolute -left-[7px] -top-4 bottom-[-16px] w-px origin-top bg-ink/25" />}
              </figure>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-12 gap-6">
            <div className="col-span-3 flex items-start gap-3">
              <span className="relative block h-[clamp(3.4rem,5vw,5.4rem)] overflow-hidden font-medium leading-none tracking-[-0.06em] text-signal" aria-hidden>
                <span className="lt-count block">
                  {PHASES.map((p) => (
                    <span key={p.n} className="block h-[clamp(3.4rem,5vw,5.4rem)] text-[clamp(3.4rem,5vw,5.4rem)] leading-none">
                      {p.n}
                    </span>
                  ))}
                </span>
              </span>
            </div>
            <div className="relative col-span-6 min-h-[7.5rem]">
              {PHASES.map((p) => (
                <div key={p.n} className="lt-copy absolute inset-0">
                  <h3 className="text-[clamp(2rem,3vw,3.2rem)] font-medium leading-none tracking-[-0.045em]">{p.title}</h3>
                  <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.55] text-ink/70">{p.text}</p>
                </div>
              ))}
            </div>
            <div className="col-span-3 self-end">
              <div className="relative h-[2px] bg-ink/10">
                <span className="lt-fill absolute inset-0 origin-left bg-signal" />
              </div>
              <p className="label mt-2 text-[9.5px] text-mute">Illustrative photography</p>
            </div>
          </div>
        </div>

        {/* Tablet / mobile: stacked progression */}
        <ol className="mt-12 grid gap-12 lg:hidden">
          {PHASES.map((p, i) => (
            <li key={p.n} className="lt-m">
              <div className="lt-m-img relative overflow-hidden bg-ink-2" style={{ aspectRatio: ["4 / 5", "4 / 3", "16 / 10"][i] }}>
                <img src={photoSrc(p.photo, 1000, 800)} alt={PHOTOS[p.photo].alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
                <span className="label absolute left-3 top-3 bg-paper px-2 py-1 text-[9.5px] text-ink">{p.scale}</span>
              </div>
              <div className="mt-5 flex items-baseline gap-4 border-t border-line pt-4">
                <span className="font-mono text-[12px] text-signal">{p.n}</span>
                <div>
                  <h3 className="text-[2rem] font-medium leading-none tracking-[-0.045em]">{p.title}</h3>
                  <p className="mt-3 text-[15px] leading-[1.55] text-ink/70">{p.text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
