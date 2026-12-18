"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { SectionLabel, MaskLines } from "./ui";

const STEPS = ["One rack", "An infrastructure row", "A modular environment", "Supporting systems", "The complete environment"];

export default function ScaleOut() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const section = root.current!;
      gsap.fromTo(".so-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 80%", end: "top 30%", scrub: 0.7 } });
      gsap.fromTo(".so-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: section, start: "top 70%", end: "top 25%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        const steps = gsap.utils.toArray<HTMLElement>(".so-step", section);
        gsap.set(steps, { opacity: 0.35 });
        gsap.set(".so-sys", { scaleX: 0 });
        gsap.set(".so-drop", { scaleY: 0 });
        gsap.set([".so-bays", ".so-syslabels"], { opacity: 0 });
        const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
        const mark = (k: number, at: number) => {
          tl.to(steps, { opacity: 0.35, duration: 0.3 }, at).to(steps[k], { opacity: 1, duration: 0.3 }, at);
          tl.to(".so-count", { yPercent: -100 * k, duration: 0.5 }, at);
        };
        // 1. one rack: a narrow vertical aperture
        tl.fromTo(".so-vis", { clipPath: "inset(50% 47.5% 8% 47.5%)" }, { clipPath: "inset(46% 46.5% 8% 46.5%)", duration: 0.6 }, 0);
        tl.fromTo(".so-img", { scale: 1.45 }, { scale: 1.32, duration: 0.6 }, 0);
        mark(0, 0);
        // 2. a row: the aperture opens horizontally
        tl.to(".so-vis", { clipPath: "inset(58% 6% 14% 6%)" }, 0.8);
        mark(1, 0.8);
        // 3. multiple rows: the aperture grows into a modular environment, bays appear
        tl.to(".so-vis", { clipPath: "inset(40% 6% 8% 6%)" }, 2);
        tl.to(".so-img", { scale: 1.18 }, 2);
        tl.to(".so-bays", { opacity: 1, duration: 0.6 }, 2.4);
        mark(2, 2);
        // 4. supporting infrastructure becomes visible
        tl.to(".so-sys", { scaleX: 1, stagger: 0.15, duration: 0.9, ease: "power2.out" }, 3.2);
        tl.to(".so-drop", { scaleY: 1, stagger: 0.1, duration: 0.7, ease: "power2.out" }, 3.5);
        tl.to(".so-syslabels", { opacity: 1, duration: 0.5 }, 3.6);
        mark(3, 3.2);
        // 5. the camera pulls back to reveal the whole environment
        tl.to(".so-vis", { clipPath: "inset(0% 0% 0% 0%)" }, 4.5);
        tl.to(".so-img", { scale: 1.02 }, 4.5);
        tl.to(".so-copy", { opacity: 0, y: -30, duration: 0.6 }, 4.5);
        tl.to([".so-bays", ".so-syslabels"], { opacity: 0, duration: 0.5 }, 4.5);
        tl.to([".so-sys", ".so-drop"], { opacity: 0, duration: 0.5 }, 4.6);
        tl.to(".so-shade", { opacity: 1, duration: 0.6 }, 4.9);
        tl.to(".so-steps", { color: "#ecece9", duration: 0.4 }, 4.8);
        mark(4, 4.5);
        tl.to({}, { duration: 0.5 });

        gsap.timeline({
          scrollTrigger: { trigger: ".so-pin", start: "top top", end: () => `+=${Math.round(window.innerHeight * 2.6)}`, pin: true, scrub: 0.8, invalidateOnRefresh: true },
        }).add(tl);
        return () => {
          delete section.dataset.mode;
        };
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(".so-m", { clipPath: "inset(0% 44% 0% 44%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: ".so-m", start: "top 90%", end: "top 30%", scrub: 0.6 } });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="scale" ref={root} aria-labelledby="so-title" className="relative bg-paper">
      <div className="so-pin relative overflow-hidden lg:h-[100svh] lg:min-h-[700px]">
        {/* Desktop visual layer */}
        <div className="so-vis absolute inset-0 hidden bg-ink lg:block">
          <img src={photoSrc("hall", 2200, 1400)} alt={PHOTOS.hall.alt} loading="lazy" className="so-img absolute inset-0 h-full w-full object-cover" />
          <span aria-hidden className="so-shade absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.55)_0%,rgba(14,16,19,0)_35%,rgba(14,16,19,0)_60%,rgba(14,16,19,0.7)_100%)] opacity-0" />
        </div>
        {/* Overlays inside the modular-environment aperture (inset 40% 6% 8% 6%) */}
        <div aria-hidden className="pointer-events-none absolute bottom-[8%] left-[6%] right-[6%] top-[40%] hidden lg:block">
          <div className="so-bays absolute inset-0 grid grid-cols-4 grid-rows-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="border border-dashed border-white/35" />
            ))}
          </div>
          <span className="so-sys absolute left-0 right-0 top-[8%] h-[2px] origin-left bg-signal" />
          <span className="so-sys absolute left-0 right-0 top-[14%] h-[2px] origin-left bg-pale/90" />
          <span className="so-sys absolute left-0 right-0 top-[20%] h-px origin-left bg-white/75" />
          {[25, 50, 75].map((x) => (
            <span key={x} className="so-drop absolute bottom-0 top-[8%] w-px origin-top bg-signal/60" style={{ left: `${x}%` }} />
          ))}
          <div className="so-syslabels absolute left-3 top-[4%] flex flex-col gap-1.5">
            <span className="label bg-ink/60 px-2 py-0.5 text-[9.5px] text-signal">Power distribution</span>
            <span className="label bg-ink/60 px-2 py-0.5 text-[9.5px] text-pale">Cooling loop</span>
            <span className="label bg-ink/60 px-2 py-0.5 text-[9.5px] text-white">Network fabric</span>
          </div>
        </div>

        <div className="relative mx-auto flex h-full max-w-[1680px] flex-col px-5 py-[14vh] md:px-10 lg:py-0 lg:pb-[5vh] lg:pt-[112px]">
          <div className="so-copy">
            <div className="flex items-center justify-between border-t border-line pt-4">
              <SectionLabel>06 / Infrastructure at scale</SectionLabel>
              <p className="label hidden text-mute sm:block">Modular planning</p>
            </div>
            <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-6">
              <h2 id="so-title" className="text-[clamp(2.4rem,4.4vw,5.2rem)] font-medium leading-[0.94] tracking-[-0.052em] lg:col-span-6">
                <MaskLines lines={["Built for what", "comes next."]} cls="so-line" />
              </h2>
              <div className="lg:col-span-5 lg:col-start-8">
                <p className="so-fade text-[clamp(14.5px,1.05vw,17px)] leading-[1.55] text-ink/75">
                  Computing requirements continue to evolve as organizations develop new technologies and expand their
                  ambitions.
                </p>
                <p className="so-fade mt-4 text-[clamp(14.5px,1.05vw,17px)] leading-[1.55] text-ink/75">
                  ZenG&apos;s scalable infrastructure direction focuses on modular planning, adaptable computing environments,
                  and the ability to accommodate future growth.
                </p>
              </div>
            </div>
          </div>

          {/* Mobile visual */}
          <figure className="so-m relative mt-12 aspect-[4/3] overflow-hidden bg-ink lg:hidden">
            <img src={photoSrc("hall", 1000, 750)} alt={PHOTOS.hall.alt} loading="lazy" className="h-full w-full object-cover" />
          </figure>

          {/* Step indicator */}
          <div className="so-steps relative mt-8 flex items-end justify-between gap-6 text-ink lg:mt-auto">
            <div className="hidden items-baseline gap-4 lg:flex">
              <span className="relative block h-[1.1em] overflow-hidden font-mono text-[13px] text-signal">
                <span className="so-count block">
                  {STEPS.map((_, i) => (
                    <span key={i} className="block h-[1.1em] leading-[1.1em]">
                      0{i + 1}
                    </span>
                  ))}
                </span>
              </span>
              <span className="label text-[10px] opacity-60">/ 05</span>
            </div>
            <ol className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-end">
              {STEPS.map((s, i) => (
                <li key={s} className="so-step label text-[10px]">
                  <span className="text-signal">0{i + 1}</span> {s}
                </li>
              ))}
            </ol>
          </div>
          <p className="label mt-3 text-[10px] text-mute lg:hidden">Illustrative photography. No capacities implied.</p>
        </div>
      </div>
    </section>
  );
}
