"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Our Vision — photography-led cinematic sequence.
 * Photo: "Cable network" by Taylor Vick, Unsplash License (free to use).
 * Served from Unsplash's CDN at responsive widths. Conceptual imagery only —
 * not a Zeng USA facility.
 */
const PHOTO = "https://images.unsplash.com/photo-1558494949-ef010cbdcc31";
const src = (w: number) => `${PHOTO}?auto=format&fit=crop&w=${w}&q=78`;
const SRCSET = [960, 1600, 2400, 3200].map((w) => `${src(w)} ${w}w`).join(", ");

const LINE_1 = ["Building", "the", "Foundation."];
const LINE_2 = ["Powering", "the", "Future."];
const DESCRIPTION =
  "Our vision is to develop scalable infrastructure that supports the next generation of artificial intelligence and advanced computing across America.";

export default function Vision() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();

      const build = (desktop: boolean) => {
        const tl = gsap.timeline({ defaults: { ease: "none" }, paused: reduce });

        /* ---- 01 · Introduction: photo sits in a partial, off-centre frame ---- */
        tl.fromTo(
          ".vz-frame",
          {
            clipPath: desktop
              ? "inset(50% 7% 9% 50% round 22px)"
              : "inset(56% 5% 12% 28% round 16px)",
          },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 2, ease: "power2.inOut" },
          0.2
        )
          /* ---- 02 · Expansion: scale settles as the frame opens ---- */
          .fromTo(".vz-media", { scale: 1.45, yPercent: 6 }, { scale: 1.12, yPercent: 0, duration: 2.2, ease: "power2.inOut" }, 0.2)
          .fromTo(".vz-shade", { opacity: 0 }, { opacity: 1, duration: 1.6 }, 1)
          .to(".vz-label-row", { opacity: 0.8, duration: 0.8 }, 1.2)

          /* ---- 03 · Parallax: type travels faster than the photograph ---- */
          .to(".vz-media", { yPercent: -7, scale: 1.06, duration: 2.6 }, 2.4)
          .to(".vz-head", { y: () => window.innerHeight * (desktop ? 0.13 : 0.1), duration: 2.8 }, 2.2)
          .to(".vz-line-1", { xPercent: desktop ? -1 : 0, duration: 2.6 }, 2.2)
          .to(".vz-line-2", { xPercent: desktop ? 4 : 0, duration: 2.6 }, 2.2)
          .to(".vz-line-1", { opacity: 0.62, duration: 1.6 }, 3.2)

          /* ---- 04 · Vision reveal: statement arrives, photo comes to rest ---- */
          .to(".vz-media", { scale: 1, yPercent: -9, duration: 1.8, ease: "power1.out" }, 5)
          .fromTo(".vz-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.out" }, 4.6)
          .fromTo(
            ".vz-desc-line",
            { yPercent: 110 },
            { yPercent: 0, duration: 0.9, stagger: 0.12, ease: "power3.out" },
            4.8
          )
          .fromTo(".vz-meta", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8 }, 5.3)
          .fromTo(".vz-floor", { opacity: 0 }, { opacity: 1, duration: 1.4 }, 5.4)
          .to({}, { duration: 0.5 });

        return tl;
      };

      if (reduce) {
        build(window.innerWidth >= 768).progress(1);
        return;
      }

      // Headline enters while the section scrolls into view (before the pin).
      gsap.fromTo(
        ".vz-word",
        { yPercent: 115 },
        {
          yPercent: 0,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: { trigger: ".vz-stage", start: "top 80%", end: "top 15%", scrub: 0.8 },
        }
      );
      gsap.fromTo(
        ".vz-label-row",
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          ease: "power2.out",
          scrollTrigger: { trigger: ".vz-stage", start: "top 75%", end: "top 35%", scrub: 0.8 },
        }
      );

      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const tl = build(desktop);
        gsap
          .timeline({
            scrollTrigger: {
              trigger: ".vz-stage",
              start: "top top",
              end: desktop ? "+=220%" : "+=170%",
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          .add(tl.paused(false));
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="vision" ref={root} aria-labelledby="vision-title" className="relative bg-ink">
      <div className="vz-stage relative h-[100svh] min-h-[600px] overflow-hidden">
        {/* ---------- Photograph (background plane) ---------- */}
        <div className="vz-frame absolute inset-0 overflow-hidden will-change-[clip-path]">
          <div className="vz-media absolute inset-[-6%] will-change-transform">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src(2400)}
              srcSet={SRCSET}
              sizes="100vw"
              alt="Server racks with orange and teal network cabling — conceptual photograph"
              className="h-full w-full object-cover object-[50%_42%]"
              loading="eager"
              decoding="async"
            />
          </div>
          {/* Legibility shading: left-to-right and top fade */}
          <div
            aria-hidden
            className="vz-shade absolute inset-0 bg-[linear-gradient(100deg,rgba(6,7,10,0.86)_0%,rgba(6,7,10,0.55)_42%,rgba(6,7,10,0.15)_75%),linear-gradient(180deg,rgba(6,7,10,0.55)_0%,rgba(6,7,10,0)_30%)]"
          />
          <div
            aria-hidden
            className="vz-floor absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(0deg,#06070a_0%,rgba(6,7,10,0.75)_35%,rgba(6,7,10,0)_100%)]"
          />
        </div>

        {/* ---------- Label row ---------- */}
        <div className="vz-label-row absolute inset-x-5 top-[84px] flex items-center justify-between gap-6 border-t border-line pt-4 md:inset-x-10 md:top-[92px]">
          <p className="label flex items-center gap-3 text-bone/85">
            <span className="h-px w-8 bg-signal" /> Our vision
          </p>
          <p className="label hidden text-mute sm:block">03 — Vision</p>
        </div>

        {/* ---------- Headline (foreground plane) ---------- */}
        <h2
          id="vision-title"
          className="vz-head absolute inset-x-5 top-[22%] text-[clamp(2.7rem,7.2vw,9rem)] font-medium leading-[0.9] tracking-[-0.055em] will-change-transform md:inset-x-10 md:top-[24%]"
        >
          <span className="vz-line-1 block will-change-transform">
            {LINE_1.map((w) => (
              <Word key={w} w={w} />
            ))}
          </span>
          <span className="vz-line-2 block text-bone will-change-transform md:pl-[14%]">
            {LINE_2.map((w) => (
              <Word key={w} w={w} className={w === "Future." ? "text-signal" : ""} />
            ))}
          </span>
        </h2>

        {/* ---------- Vision statement ---------- */}
        <div className="absolute inset-x-5 bottom-8 grid gap-6 md:inset-x-10 md:bottom-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6 lg:col-span-5">
            <span className="vz-rule mb-6 block h-px w-16 origin-left bg-signal" />
            <p className="max-w-[40ch] text-[clamp(1.05rem,1.45vw,1.4rem)] leading-[1.45] tracking-[-0.012em] text-bone/90">
              <span className="sr-only">{DESCRIPTION}</span>
              <span aria-hidden className="vz-desc-line-wrap block overflow-hidden pb-[0.06em]">
                <span className="vz-desc-line block">{DESCRIPTION}</span>
              </span>
            </p>
          </div>
          <div className="vz-meta flex flex-col gap-1 md:col-span-5 md:col-start-8 md:items-end md:text-right">
            <span className="label text-bone/70">Conceptual photography · Not a Zeng USA facility</span>
            <span className="label text-mute">
              Photo:{" "}
              <a
                href="https://unsplash.com/photos/cable-network-M5tzZtFCOfs"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-line underline-offset-4 transition-colors hover:text-bone"
              >
                Taylor Vick / Unsplash
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({ w, className = "" }: { w: string; className?: string }) {
  return (
    <>
      <span className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
        <span className={`vz-word inline-block will-change-transform ${className}`}>{w}</span>
      </span>{" "}
    </>
  );
}
