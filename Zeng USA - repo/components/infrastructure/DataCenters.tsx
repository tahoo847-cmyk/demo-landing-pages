"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "./ui";

const SHOTS: { photo: PhotoKey; n: string; label: string }[] = [
  { photo: "aerial", n: "A", label: "Exterior — site and envelope" },
  { photo: "corridor", n: "B", label: "Structure — containment and service paths" },
  { photo: "hall", n: "C", label: "Interior — the server hall" },
];
const FOCUS = [
  "AI-ready data center architecture",
  "High-density computing environments",
  "Infrastructure capacity planning",
  "Integrated power and cooling requirements",
  "Modular development and future expansion",
];

export default function DataCenters() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const section = root.current!;
      gsap.fromTo(".dc-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".dc-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".dc-fade", { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.07, ease: "none", scrollTrigger: { trigger: ".dc-copy", start: "top 82%", end: "top 45%", scrub: 0.6 } });
      gsap.fromTo(".dc-li", { opacity: 0, x: -16 }, { opacity: 1, x: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".dc-list", start: "top 90%", end: "top 60%", scrub: 0.6 } });
      gsap.fromTo(".dc-li-rule", { scaleX: 0 }, { scaleX: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".dc-list", start: "top 90%", end: "top 55%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      // Desktop: one continuous journey — exterior → structure → interior.
      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        gsap.set(".dc-shot-1", { clipPath: "inset(50% 50% 50% 50%)" });
        gsap.set(".dc-shot-2", { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" });
        gsap.set(".dc-prog", { scaleX: 0 });
        gsap.set(".dc-hud", { opacity: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", immediateRender: false },
          scrollTrigger: { trigger: ".dc-pin", start: "top top", end: "+=220%", pin: true, scrub: 0.8 },
        });
        // The frame opens from a framed window to full bleed while the camera pushes into the site.
        tl.fromTo(".dc-frame", { clipPath: "inset(14% 8% 14% 46% round 40px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1, immediateRender: true }, 0)
          .fromTo(".dc-shot-0 img", { scale: 1.05 }, { scale: 1.6, duration: 2, ease: "power1.in" }, 0.2)
          .to(".dc-copy-wrap", { opacity: 0, x: -40, duration: 0.6 }, 0.25)
          // Structure: an expanding rectangular iris from the point we push into.
          .fromTo(".dc-shot-1", { clipPath: "inset(46% 44% 46% 44%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 1.4)
          .fromTo(".dc-shot-1 img", { scale: 1.5 }, { scale: 1.08, duration: 1.6, ease: "power2.out" }, 1.4)
          // Interior: vertical shutters (left to right) reveal the hall.
          .fromTo(".dc-shot-2", { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)" }, { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: 1.1 }, 2.9)
          .fromTo(".dc-shot-2 img", { scale: 1.3, xPercent: -4 }, { scale: 1.04, xPercent: 0, duration: 1.6, ease: "power2.out" }, 2.9)
          .to({}, { duration: 0.4 });
        // Captions + progress follow the shots.
        const caps = gsap.utils.toArray<HTMLElement>(".dc-cap", section);
        gsap.set(caps, { yPercent: 110 });
        gsap.set(caps[0], { yPercent: 0 });
        [1.6, 3.1].forEach((at, i) => {
          tl.to(caps[i], { yPercent: -110, duration: 0.4 }, at).fromTo(caps[i + 1], { yPercent: 110 }, { yPercent: 0, duration: 0.4 }, at + 0.15);
        });
        tl.fromTo(".dc-prog", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration() }, 0);
        tl.fromTo(".dc-hud", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.6);
        return () => {
          delete section.dataset.mode;
        };
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".dc-m").forEach((el) =>
          gsap.fromTo(el, { clipPath: "inset(10% 10% 10% 10% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.6 } })
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="data-centers" ref={root} aria-labelledby="dc-title" className="dc relative bg-paper-2">
      {/* Desktop: pinned cinematic journey */}
      <div className="dc-pin relative hidden h-[100svh] min-h-[640px] overflow-hidden lg:block">
        <div className="dc-frame absolute inset-0 bg-ink">
          {SHOTS.map((s, i) => (
            <div key={s.photo} className={`dc-shot-${i} absolute inset-0 overflow-hidden`}>
              <img src={photoSrc(s.photo, 2000, 1250)} alt={PHOTOS[s.photo].alt} loading="lazy" className="h-full w-full object-cover" />
            </div>
          ))}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.45)_0%,rgba(14,16,19,0)_28%,rgba(14,16,19,0)_60%,rgba(14,16,19,0.7)_100%)]" />
          <div className="dc-hud absolute inset-0 text-paper" aria-hidden>
            <span className="ix-tick left-10 top-[120px] text-signal" />
            <span className="ix-tick right-10 top-[120px] text-signal" />
            <span className="ix-tick bottom-[130px] left-10 text-signal" />
            <span className="ix-tick bottom-[130px] right-10 text-signal" />
            <div className="absolute bottom-[56px] left-10 right-10 flex items-end justify-between gap-8">
              <div className="min-w-0">
                <p className="label text-[10px] text-white/60">02 / AI data centers — conceptual journey</p>
                <div className="relative mt-3 h-[1.6em] overflow-hidden text-[clamp(1.1rem,1.6vw,1.6rem)] font-medium tracking-[-0.02em]">
                  {SHOTS.map((s) => (
                    <p key={s.n} className="dc-cap absolute inset-x-0 top-0 whitespace-nowrap">
                      <span className="mr-3 font-mono text-[0.7em] text-signal">{s.n}</span>
                      {s.label}
                    </p>
                  ))}
                </div>
              </div>
              <div className="w-[240px] shrink-0">
                <div className="relative h-[2px] bg-white/20">
                  <span className="dc-prog absolute inset-0 origin-left bg-signal" />
                </div>
                <p className="label mt-2.5 flex justify-between text-[9.5px] text-white/55">
                  <span>Exterior</span>
                  <span>Structure</span>
                  <span>Interior</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="dc-copy-wrap relative mx-auto h-full max-w-[1680px] px-10 pt-[120px]">
          <div className="max-w-[40%]">
            <SectionLabel>02 / AI data centers</SectionLabel>
            <p aria-hidden className="mt-8 text-[clamp(2.8rem,5.2vw,6.2rem)] font-medium leading-[0.92] tracking-[-0.055em]">
              Where intelligence <span className="text-mute">takes shape.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Copy + technical focus (all breakpoints) */}
      <div className="dc-copy mx-auto max-w-[1680px] px-5 py-[14vh] md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4 lg:hidden">
          <SectionLabel>02 / AI data centers</SectionLabel>
        </div>
        <div className="mt-10 grid gap-12 lg:mt-0 lg:grid-cols-12 lg:gap-6">
          <h2 id="dc-title" className="dc-title text-[clamp(2.4rem,4.4vw,5rem)] font-medium leading-[0.94] tracking-[-0.052em] lg:col-span-5">
            <MaskLines lines={["Where intelligence", "takes shape."]} cls="dc-line" />
          </h2>
          <div className="lg:col-span-6 lg:col-start-7">
            <p className="dc-fade text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
              ZenG&apos;s data center development focus is centered on the physical environments required to support
              artificial intelligence and advanced computing.
            </p>
            <p className="dc-fade mt-5 text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
              Our approach considers computing density, energy requirements, thermal management, connectivity, and future
              expansion as interconnected elements of AI-ready infrastructure.
            </p>
            <p className="label dc-fade mt-12 text-mute">Technical focus</p>
            <ul className="dc-list mt-4">
              {FOCUS.map((f, i) => (
                <li key={f} className="dc-li relative flex items-baseline gap-5 py-4 text-[clamp(16px,1.3vw,20px)] font-medium tracking-[-0.015em]">
                  <span aria-hidden className="dc-li-rule absolute left-0 right-0 top-0 h-px origin-left bg-line" />
                  <span className="font-mono text-[11px] text-signal">0{i + 1}</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Tablet / mobile: the three views as a sequence */}
        <div className="mt-14 grid gap-3 sm:grid-cols-3 lg:hidden">
          {SHOTS.map((s) => (
            <figure key={s.photo} className="dc-m relative aspect-[4/5] overflow-hidden bg-ink">
              <img src={photoSrc(s.photo, 800, 1000)} alt={PHOTOS[s.photo].alt} loading="lazy" className="h-full w-full object-cover" />
              <figcaption className="label absolute inset-x-3 bottom-3 text-[9.5px] text-white/85">
                <span className="text-signal">{s.n}</span> {s.label.split(" — ")[0]}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="label mt-6 text-[10px] text-mute">Illustrative photography. Not ZenG facilities.</p>
      </div>
    </section>
  );
}
