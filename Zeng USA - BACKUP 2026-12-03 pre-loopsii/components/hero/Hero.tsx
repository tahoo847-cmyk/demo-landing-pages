"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";
import { Arrow } from "@/components/Nav";
import type { HallState } from "./DataHall";

const DataHall = dynamic(() => import("./DataHall"), { ssr: false });

const HEADLINE = [["Building", "the"], ["Infrastructure", "Behind"], ["Tomorrow’s", "Intelligence."]];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const state = useRef<HallState>({ progress: 0, intro: 0, mx: 0, my: 0, active: true });
  const [running, setRunning] = useState(true);

  // Pause the WebGL loop when the hero is far off-screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting && !prefersReducedMotion()), {
      rootMargin: "100px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const s = state.current;
      const reduce = prefersReducedMotion();

      if (reduce) {
        s.intro = 1;
        gsap.set("[data-intro]", { opacity: 1 });
        return;
      }

      /* ---------- Entrance ---------- */
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .set("[data-intro]", { opacity: 1 })
        .fromTo(".hero-stage", { opacity: 0 }, { opacity: 1, duration: 1.6, ease: "power2.out" }, 0)
        .to(s, { intro: 1, duration: 3.2, ease: "power3.inOut" }, 0)
        .fromTo(
          ".hud-line",
          { scaleX: 0 },
          { scaleX: 1, duration: 1.6, stagger: 0.08, ease: "power3.inOut" },
          0.4
        )
        .fromTo(".hud-bracket", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1, stagger: 0.05 }, 0.9)
        .fromTo(".hud-text", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 1, stagger: 0.05 }, 1.1)
        .fromTo(".hero-eyebrow", { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 1.2 }, 1.0)
        .fromTo(
          ".hero-word",
          { yPercent: 115, rotate: 4 },
          { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.07 },
          1.1
        )
        .fromTo(".hero-sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.3 }, 1.7)
        .fromTo(".hero-cta", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 1.85)
        .fromTo(".hero-scroll", { opacity: 0 }, { opacity: 1, duration: 1 }, 2.3);

      /* ---------- Pointer depth ---------- */
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      let onMove: ((e: PointerEvent) => void) | null = null;
      if (finePointer) {
        const hudX = gsap.quickTo(".hero-hud", "x", { duration: 1.2, ease: "power3.out" });
        const hudY = gsap.quickTo(".hero-hud", "y", { duration: 1.2, ease: "power3.out" });
        const cpX = gsap.quickTo(".hero-copy", "x", { duration: 1.4, ease: "power3.out" });
        const cpY = gsap.quickTo(".hero-copy", "y", { duration: 1.4, ease: "power3.out" });
        onMove = (e: PointerEvent) => {
          const mx = (e.clientX / window.innerWidth) * 2 - 1;
          const my = (e.clientY / window.innerHeight) * 2 - 1;
          gsap.to(s, { mx, my, duration: 1.2, ease: "power2.out", overwrite: true });
          hudX(mx * -14);
          hudY(my * -10);
          cpX(mx * 6);
          cpY(my * 4);
        };
        window.addEventListener("pointermove", onMove);
      }

      /* ---------- Scroll transformation ---------- */
      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean };
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: desktop ? "+=110%" : "+=70%",
              scrub: 0.8,
              pin: true,
              anticipatePin: 1,
            },
          });

          tl.to(s, { progress: 1, duration: 1 }, 0)
            // headline lifts away in layers
            .to(".hero-line-0", { yPercent: -40, opacity: 0, duration: 0.45 }, 0.05)
            .to(".hero-line-1", { yPercent: -50, opacity: 0, duration: 0.45 }, 0.1)
            .to(".hero-line-2", { yPercent: -60, opacity: 0, duration: 0.45 }, 0.15)
            .to(".hero-eyebrow", { opacity: 0, duration: 0.25 }, 0.05)
            .to([".hero-sub", ".hero-ctas", ".hero-scroll"], { opacity: 0, y: -30, duration: 0.35 }, 0.05)
            .to(".hero-hud-fade", { opacity: 0, duration: 0.3 }, 0.1)
            // the full-bleed view compresses into a framed exhibit
            .fromTo(
              ".hero-stage",
              { clipPath: "inset(0% 0% 0% 0% round 0px)" },
              {
                clipPath: desktop
                  ? "inset(12% 7% 12% 7% round 28px)"
                  : "inset(18% 4% 18% 4% round 20px)",
                duration: 0.75,
              },
              0.25
            )
            .fromTo(".hero-canvas", { scale: 1.12 }, { scale: 1, duration: 1 }, 0)
            .to(".hero-shade", { opacity: 0.3, duration: 0.6 }, 0.4)
            .fromTo(".hero-caption", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }, 0.62)
            .fromTo(".hero-next", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35 }, 0.65);
        }
      );

      return () => {
        if (onMove) window.removeEventListener("pointermove", onMove);
        mm.revert();
      };
    },
    { scope: root }
  );

  useEffect(() => {
    // Refresh after fonts settle so pin spacing is accurate.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink"
    >
      {/* ---------- Visual stage ---------- */}
      <div className="hero-stage absolute inset-0 overflow-hidden will-change-[clip-path]" data-intro>
        <div className="hero-canvas absolute inset-0 origin-[50%_45%]">
          <DataHall state={state} running={running} />
        </div>

        {/* Legibility shading */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(6,7,10,0.88)_0%,rgba(6,7,10,0.55)_38%,rgba(6,7,10,0)_68%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-[linear-gradient(0deg,rgba(6,7,10,0.95)_0%,rgba(6,7,10,0)_100%)]"
        />
        <div aria-hidden className="hero-shade pointer-events-none absolute inset-0 bg-ink opacity-0" />

        {/* Caption revealed once framed */}
        <div className="hero-caption pointer-events-none absolute inset-x-[4%] bottom-[18%] flex items-end justify-between gap-6 p-4 opacity-0 md:inset-x-[7%] md:bottom-[12%] md:p-7">
          <span className="label text-bone/80">Fig. 01 — Conceptual AI data hall</span>
          <span className="label hidden text-mute sm:block">Rendered visualization · Not an operating facility</span>
        </div>
      </div>

      {/* ---------- HUD layer ---------- */}
      <div aria-hidden className="hero-hud pointer-events-none absolute inset-0 hidden md:block">
        <div className="hero-hud-fade absolute inset-0">
          {/* frame brackets */}
          <Bracket className="left-10 top-24" data-intro />
          <Bracket className="right-10 top-24 rotate-90" data-intro />
          <Bracket className="bottom-10 right-10 rotate-180" data-intro />

          {/* top rule with ticks */}
          <div className="absolute left-10 right-10 top-[88px] flex items-center gap-4">
            <span className="hud-text label text-mute" data-intro>
              ZU—00 · Cold aisle / Compute hall
            </span>
            <span className="hud-line h-px flex-1 origin-left bg-line" />
            <span className="hud-text label text-mute" data-intro>
              Continental US · 39.83°N 98.58°W
            </span>
          </div>

          {/* right-side spec ladder (descriptive, no figures) */}
          <ul className="absolute right-10 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-4 xl:flex">
            {["Compute", "Power", "Cooling", "Network"].map((t, i) => (
              <li key={t} className="hud-text flex items-center gap-3" data-intro>
                <span className="label text-mute">{t}</span>
                <span className="label text-bone/40">0{i + 1}</span>
                <span className={`h-px ${i === 0 ? "w-10 bg-signal" : "w-5 bg-bone/30"}`} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ---------- Copy ---------- */}
      <div className="hero-copy relative z-10 mx-auto flex h-full max-w-[1680px] flex-col justify-end px-5 pb-8 md:px-10 md:pb-10">
        <p className="hero-eyebrow label mb-6 flex items-center gap-3 text-bone/80 md:mb-8" data-intro>
          <span className="relative flex h-2 w-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-signal/60" />
            <span className="relative h-2 w-2 rounded-full bg-signal" />
          </span>
          Engineering the next era of computing
        </p>

        <h1
          id="hero-title"
          className="max-w-[15ch] text-[clamp(2.6rem,7.2vw,7.6rem)] font-medium leading-[0.94] tracking-[-0.045em]"
        >
          {HEADLINE.map((line, li) => (
            <span key={li} className={`mask-line hero-line-${li}`}>
              {line.map((w, wi) => (
                <span key={wi}>
                  <span className={`mask-word hero-word ${li === 2 ? (wi === 0 ? "text-bone/55" : "") : ""}`} data-intro>
                    {w}
                  </span>
                  {wi < line.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <div className="mt-8 grid gap-8 border-t border-line pt-6 md:mt-12 md:grid-cols-12 md:items-end md:gap-6">
          <p className="hero-sub max-w-[44ch] text-[15px] leading-relaxed text-bone/70 md:col-span-5 md:text-base" data-intro>
            Developing scalable AI data center and advanced computing infrastructure designed for the next
            generation of intelligent enterprises.
          </p>

          <div className="hero-ctas flex flex-wrap items-center gap-3 md:col-span-5 md:col-start-7">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget("#about");
              }}
              className="hero-cta group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-signal py-3 pl-6 pr-3 text-sm font-medium text-ink"
              data-intro
            >
              <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-bone transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
              <span className="roll relative">
                <span>Explore Our Infrastructure</span>
                <span aria-hidden>Explore Our Infrastructure</span>
              </span>
              <span className="relative grid h-8 w-8 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 ease-out-expo group-hover:rotate-90">
                <Arrow />
              </span>
            </a>
            <a
              href="#contact"
              onClick={(e) => e.preventDefault()}
              className="hero-cta group inline-flex items-center gap-3 rounded-full border border-bone/20 px-6 py-3 text-sm text-bone transition-colors duration-500 hover:border-bone/60"
              data-intro
            >
              <span className="roll">
                <span>Connect With Us</span>
                <span aria-hidden>Connect With Us</span>
              </span>
            </a>
          </div>

          <div className="hero-scroll hidden items-center justify-end gap-3 md:col-span-1 md:col-start-12 md:flex" data-intro>
            <span className="label text-mute">Scroll</span>
            <span className="relative h-10 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_ease-in-out_infinite] bg-bone" />
            </span>
          </div>
        </div>
      </div>

      {/* ---------- Hand-off to About ---------- */}
      <div className="hero-next pointer-events-none absolute inset-x-0 bottom-[7%] z-10 mx-auto flex max-w-[1680px] items-center gap-4 px-[5%] opacity-0 md:bottom-[4.5%] md:px-[7%]">
        <span className="label text-signal">02</span>
        <span className="h-px w-12 bg-line" />
        <span className="label text-bone/80">About Zeng USA</span>
      </div>
    </section>
  );
}

function Bracket({ className = "", ...rest }: { className?: string } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={`hud-bracket absolute h-4 w-4 ${className}`} {...rest}>
      <span className="absolute left-0 top-0 h-px w-full bg-bone/60" />
      <span className="absolute left-0 top-0 h-full w-px bg-bone/60" />
    </span>
  );
}
