"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/photos";
import { Mark } from "@/components/hero/TileGrid";
import { whenReady } from "@/lib/anim";

const HEADLINE = ["Building", "for", "a", "More", "Intelligent", "Tomorrow."];
const DESCRIPTION =
  "Our vision is to develop the scalable computing infrastructure that supports the next generation of artificial intelligence across America.";

type OrbitItem = { kind: "photo"; photo: PhotoKey } | { kind: "word"; word: string };
const ORBIT: OrbitItem[] = [
  { kind: "word", word: "Compute" },
  { kind: "photo", photo: "chip" },
  { kind: "word", word: "Power" },
  { kind: "photo", photo: "aisle" },
  { kind: "word", word: "Cooling" },
  { kind: "photo", photo: "cable" },
  { kind: "word", word: "Network" },
  { kind: "photo", photo: "aerial" },
];

export default function Vision() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const orb = section.querySelector<HTMLElement>(".vision-orb")!;
      const parent = section.querySelector<HTMLElement>(".orb-parent")!;

      if (prefersReducedMotion()) {
        gsap.set(".vw-word", { opacity: 1 });
        return;
      }

      /* ---------- Shared element: hero centre cell → vision centre ---------- */
      const heroSpot = () =>
        Array.from(document.querySelectorAll<HTMLElement>(".hero-spot")).find((el) => el.offsetParent !== null);

      const ease = gsap.parseEase("power2.inOut");
      let progress = 0;

      // Both rects move while scrolling, so they are re-measured each frame
      // (after Lenis + ScrollTrigger have written) — reads only, then writes.
      const place = () => {
        const spot = heroSpot();
        if (!spot) return;
        const a = spot.getBoundingClientRect();
        const b = parent.getBoundingClientRect();
        const e = ease(progress);
        const s0 = (a.height - 6) / b.height; // tile face has a 3px inset
        gsap.set(orb, {
          x: (a.left + a.width / 2 - (b.left + b.width / 2)) * (1 - e),
          y: (a.top + a.height / 2 - (b.top + b.height / 2)) * (1 - e),
          scale: s0 + (1 - s0) * e,
        });
      };

      const travel = ScrollTrigger.create({
        // Starts at the very top of the page, so the orb always begins in the hero cell.
        start: 0,
        endTrigger: parent,
        end: "center center",
        onUpdate: (self) => (progress = self.progress),
        onLeave: () => {
          progress = 1;
          place();
        },
        onRefresh: (self) => {
          progress = self.progress;
          place();
        },
      });

      let active = true;
      const zone = ScrollTrigger.create({
        start: 0,
        endTrigger: parent,
        end: "center center-=200",
        onToggle: (self) => (active = self.isActive),
      });
      const tick = () => {
        if (active) place();
      };
      gsap.ticker.add(tick);
      place();

      // Orb arrives with the hero's tiles.
      // (After the loader, its own orb has already landed here, so no second pop.)
      const stopReady = whenReady((fromLoader) => {
        if (!fromLoader)
          gsap.fromTo(".orb-inner", { scale: 0 }, { scale: 1, duration: 1, ease: "back.out(1.7)", delay: 1.05 });
      });

      /* ---------- Typography + orbit, in step with the orb ---------- */
      gsap.fromTo(
        ".vw-word",
        { opacity: 0.12, yPercent: 30 },
        {
          opacity: 1,
          yPercent: 0,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: { trigger: ".vision-title", start: "top 88%", end: "bottom 52%", scrub: 0.6 },
        }
      );
      gsap.fromTo(".vision-label > *", { opacity: 0, y: 14 }, {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: { trigger: ".vision-label", start: "top 92%", end: "top 70%", scrub: 0.6 },
      });
      gsap.fromTo(
        ".orbit-wrap",
        { scale: 0.55, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: parent, start: "center 95%", end: "center center", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".orbit-item-inner",
        { scale: 0 },
        {
          scale: 1,
          ease: "back.out(2)",
          stagger: 0.06,
          scrollTrigger: { trigger: parent, start: "center 80%", end: "center 52%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".vision-desc > *",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: { trigger: ".vision-desc", start: "top 92%", end: "top 68%", scrub: 0.6 },
        }
      );

      /* ---------- Supporting imagery: masked entry + parallax ---------- */
      gsap.utils.toArray<HTMLElement>(".flank").forEach((el, i) => {
        gsap.fromTo(
          el.querySelector(".flank-mask"),
          { clipPath: i % 2 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 95%", end: "top 45%", scrub: 0.6 },
          }
        );
        gsap.fromTo(
          el.querySelector("img"),
          { scale: 1.3 },
          { scale: 1.05, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
        );
        gsap.fromTo(
          el,
          { y: i % 2 ? -40 : 90 },
          { y: i % 2 ? 60 : -90, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      return () => {
        gsap.ticker.remove(tick);
        stopReady();
        travel.kill();
        zone.kill();
      };
    },
    { scope: root }
  );

  return (
    <section id="vision" ref={root} aria-labelledby="vision-title" className="relative z-10 overflow-x-clip pb-[14vh] pt-[11vh] md:pt-[14vh] lg:pb-[20vh]">
      {/* ---------- Label row ---------- */}
      <div className="vision-label mx-auto flex max-w-[1680px] items-center justify-between border-t border-line px-5 pt-4 md:mx-10 md:px-0">
        <p className="label flex items-center gap-2.5">
          <span className="h-[7px] w-[7px] bg-signal" /> Our vision
        </p>
        <p className="label text-mute">02 / Vision</p>
      </div>

      {/* ---------- Headline ---------- */}
      <h2
        id="vision-title"
        className="vision-title mx-auto mt-12 max-w-[15ch] px-5 text-center text-[clamp(2.4rem,5.6vw,6.2rem)] font-medium leading-[0.97] tracking-[-0.048em] md:mt-16"
      >
        {HEADLINE.map((w, i) => (
          <span key={i}>
            <span className={`vw-word inline-block ${w === "Tomorrow." ? "text-signal" : ""}`}>{w}</span>{" "}
          </span>
        ))}
      </h2>

      {/* ---------- Orbit stage ---------- */}
      <div className="relative mx-auto mt-6 grid h-[clamp(330px,44vw,600px)] place-items-center md:mt-4">
        {/* Supporting imagery */}
        <Flank photo="corridor" className="left-5 top-[48%] w-[24vw] md:left-[6vw] md:top-[40%] md:w-[15vw]" caption="Fig. A" />
        <Flank photo="hall" className="right-5 top-[-6%] w-[22vw] md:right-[6vw] md:top-[-4%] md:w-[13vw]" caption="Fig. B" />

        <div className="orbit-wrap absolute aspect-square w-[clamp(290px,38vw,540px)]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle cx="50" cy="50" r="49.6" fill="none" stroke="rgba(14,16,19,0.22)" strokeWidth="0.25" strokeDasharray="0.6 1.4" />
            <circle cx="50" cy="50" r="33" fill="none" stroke="rgba(14,16,19,0.08)" strokeWidth="0.25" />
          </svg>
          <div className="orbit-rot absolute inset-0">
            {ORBIT.map((item, i) => {
              const a = (i / ORBIT.length) * 360;
              return (
                <div
                  key={i}
                  className="absolute left-1/2 top-1/2"
                  style={{ transform: `rotate(${a}deg) translateX(calc(clamp(290px,38vw,540px) / 2)) rotate(${-a}deg)` }}
                >
                  <div className="orbit-counter -translate-x-1/2 -translate-y-1/2">
                    <div className="orbit-item-inner">
                      {item.kind === "photo" ? (
                        <div className="h-11 w-11 overflow-hidden rounded-full border-[3px] border-paper shadow-[0_0_0_1px_rgba(14,16,19,0.14)] md:h-[clamp(48px,4.6vw,72px)] md:w-[clamp(48px,4.6vw,72px)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={photoSrc(item.photo, 160, 160)} alt="" className="h-full w-full object-cover" />
                        </div>
                      ) : (
                        <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-card px-2.5 py-1.5 text-[11px] font-medium md:px-3.5 md:py-2 md:text-[13px]">
                          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                          {item.word}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* The orb — one element shared with the hero's centre cell */}
        <div className="orb-parent relative aspect-square w-[clamp(118px,14vw,210px)]">
          <div className="vision-orb absolute inset-0 will-change-transform">
            <div className="orb-inner grid h-full w-full place-items-center rounded-full bg-signal text-ink">
              <Mark className="h-[46%] w-[46%]" accent="#fff" />
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Statement ---------- */}
      <div className="vision-desc mx-auto mt-8 flex max-w-[1680px] flex-col items-center gap-8 px-5 text-center md:mt-10">
        <p className="max-w-[44ch] text-[clamp(1.05rem,1.5vw,1.45rem)] leading-[1.42] tracking-[-0.012em] text-ink/80">
          {DESCRIPTION}
        </p>
      </div>
    </section>
  );
}

function Flank({ photo, className, caption }: { photo: PhotoKey; className: string; caption: string }) {
  return (
    <figure className={`flank absolute z-0 hidden md:block ${className}`}>
      <div className="flank-mask aspect-[3/4] overflow-hidden bg-ink-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc(photo, 520, 693)} alt={PHOTOS[photo].alt} className="h-full w-full object-cover" loading="lazy" />
      </div>
      <figcaption className="label mt-2 hidden text-[10px] text-mute md:block">{caption} — Conceptual</figcaption>
    </figure>
  );
}
