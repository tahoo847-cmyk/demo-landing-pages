"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { scrollToTarget } from "@/components/SmoothScroll";

const META = [
  ["Sector", "AI infrastructure"],
  ["Market", "United States"],
  ["Stage", "Early development"],
  ["Index", "00 / About"],
];

export default function AboutHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = root.current!;
      const frame = section.querySelector<HTMLElement>(".ah-frame")!;

      if (prefersReducedMotion()) {
        gsap.set("[data-intro]", { opacity: 1 });
        return;
      }

      /* ---------- Entrance (after the page hands off) ---------- */
      const stopIntro = whenReady(() =>
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .set("[data-intro]", { opacity: 1 })
          .fromTo(".ah-row", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1 }, 0.1)
          .fromTo(".ah-line", { yPercent: 112 }, { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0.15)
          .fromTo(frame, { "--ix": 0 }, { "--ix": 1, duration: 1.7, ease: "expo.inOut" }, 0.3)
          .fromTo(".ah-img", { scale: 1.28 }, { scale: 1, duration: 2.4 }, 0.3)
          .fromTo(".ah-side > *", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.75)
          .fromTo(".ah-tick", { scale: 0 }, { scale: 1, duration: 0.7, stagger: 0.06, ease: "back.out(3)" }, 1.3)
          .fromTo(".ah-cap", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1.4)
      );

      const mm = gsap.matchMedia();

      /* ---------- Desktop: the framed window opens into a full-bleed scene ---------- */
      mm.add("(min-width: 1024px)", () => {
        const stage = section.querySelector<HTMLElement>(".ah-stage")!;
        const slot = section.querySelector<HTMLElement>(".ah-slot")!;
        // Align the window with the copy grid (re-measured on every refresh).
        const measure = () => {
          const a = stage.getBoundingClientRect();
          const b = slot.getBoundingClientRect();
          frame.style.setProperty("--t0", `${b.top - a.top}px`);
          frame.style.setProperty("--l0", `${b.left - a.left}px`);
          frame.style.setProperty("--r0", `${a.right - b.right}px`);
          frame.style.setProperty("--b0", `${a.bottom - b.bottom}px`);
          frame.style.setProperty("--rad0", `${Math.min(b.height * 0.42, 220)}px`);
        };
        measure();
        ScrollTrigger.addEventListener("refreshInit", measure);

        gsap.set(".ah-over", { opacity: 0 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: stage, start: "top top", end: "+=125%", pin: true, scrub: 0.8 },
        });
        tl.to(frame, { "--p": 1, duration: 1, ease: "power2.inOut" }, 0)
          .fromTo(".ah-img-in", { scale: 1.14, yPercent: 3 }, { scale: 1, yPercent: -2, duration: 1.25 }, 0)
          // Copy clears out before the widening photo (or the nav bar) reaches it.
          .to(".ah-head", { y: -60, opacity: 0, duration: 0.26, ease: "power2.in" }, 0)
          .to(".ah-side", { y: -50, opacity: 0, duration: 0.24, ease: "power2.in" }, 0)
          .to(".ah-deco", { opacity: 0, duration: 0.3 }, 0)
          .fromTo(".ah-shade", { opacity: 0.35 }, { opacity: 1, duration: 0.8 }, 0.2)
          .to(".ah-over", { opacity: 1, duration: 0.35 }, 0.72)
          .fromTo(".ah-over-line", { scaleY: 0 }, { scaleY: 1, duration: 0.4, stagger: 0.02 }, 0.7)
          .to({}, { duration: 0.15 });

        return () => {
          ScrollTrigger.removeEventListener("refreshInit", measure);
          ["--t0", "--l0", "--r0", "--b0", "--rad0"].forEach((v) => frame.style.removeProperty(v));
        };
      });

      /* ---------- Mobile / tablet: gentle parallax inside the frame ---------- */
      mm.add("(max-width: 1023px)", () => {
        gsap.fromTo(
          ".ah-img-in",
          { yPercent: -5 },
          { yPercent: 5, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } }
        );
      });

      return () => {
        stopIntro();
        mm.revert();
      };
    },
    { scope: root }
  );

  return (
    <section id="about-hero" ref={root} aria-labelledby="about-title" className="ah relative">
      <div className="ah-stage relative lg:h-[100svh] lg:min-h-[700px]">
        {/* ---------- Copy layer ---------- */}
        <div className="ah-copy relative z-10 mx-auto flex max-w-[1680px] flex-col px-5 pt-[100px] md:px-10 md:pt-[124px] lg:pointer-events-none lg:absolute lg:inset-0 lg:pb-[6vh]">
          <div className="ah-head">
            <div className="ah-row flex items-center justify-between gap-4 border-t border-line pt-4" data-intro>
              <p className="label flex items-center gap-2.5">
                <span className="h-[7px] w-[7px] shrink-0 bg-signal" /> About ZenG / The next frontier
              </p>
              <p className="label hidden text-mute sm:block">United States / AI infrastructure</p>
            </div>

            <h1
              id="about-title"
              className="mt-8 text-[clamp(2.9rem,7.6vw,8.2rem)] font-medium leading-[0.92] tracking-[-0.055em] md:mt-10"
            >
              <span className="ab-mask">
                <span className="ah-line" data-intro>
                  Beyond computing.{" "}
                </span>
              </span>
              <span className="ab-mask lg:pl-[8.4%]">
                <span className="ah-line text-mute" data-intro>
                  Before intelligence.
                </span>
              </span>
            </h1>
          </div>

          <div className="mt-8 grid gap-8 md:mt-10 lg:mt-0 lg:flex-1 lg:grid-cols-12 lg:gap-6 lg:pt-[5.5vh]">
            <div className="ah-side flex flex-col justify-end gap-7 lg:pointer-events-auto lg:col-span-4">
              <dl className="hidden grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 lg:grid" data-intro>
                {META.map(([k, v]) => (
                  <div key={k}>
                    <dt className="label text-[10px] text-mute">{k}</dt>
                    <dd className="mt-1 text-[13px] font-medium tracking-[-0.01em]">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="max-w-[40ch] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-ink/80" data-intro>
                ZenG is building a vision for the next generation of AI infrastructure, where advanced computing,
                intelligent engineering, and scalable systems converge.
              </p>
              <div data-intro>
                <a
                  href="#about-origin"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget("#about-origin");
                  }}
                  className="group relative inline-flex h-12 items-center gap-3 overflow-hidden rounded-full bg-ink pl-5 pr-1.5 text-[14px] font-medium text-paper"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
                  />
                  <span className="roll relative">
                    <span>Discover Our Story</span>
                    <span aria-hidden>Discover Our Story</span>
                  </span>
                  <span className="relative grid h-9 w-9 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                    <ArrowDown className="transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5" />
                  </span>
                </a>
              </div>
            </div>

            {/* The window the photograph opens from (desktop) */}
            <div aria-hidden className="ah-slot relative hidden lg:col-span-7 lg:col-start-6 lg:block">
              <div className="ah-deco absolute inset-0 text-ink">
                <span className="ah-tick ab-tick -left-[5px] -top-[5px]" />
                <span className="ah-tick ab-tick -right-[5px] -top-[5px]" />
                <span className="ah-tick ab-tick -bottom-[5px] -left-[5px]" />
                <span className="ah-tick ab-tick -bottom-[5px] -right-[5px]" />
                <span className="ah-cap label absolute -top-6 right-0 text-[10px] text-mute">Fig. 00 — Conceptual</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Frame layer ---------- */}
        <div className="relative mt-10 px-5 md:px-10 lg:absolute lg:inset-0 lg:mt-0 lg:px-0">
          <figure className="ah-frame relative aspect-[4/5] overflow-hidden bg-ink-2 sm:aspect-[16/10] lg:absolute lg:inset-0 lg:aspect-auto">
            <div className="ah-img absolute inset-0">
              <div className="ah-img-in absolute inset-[-7%] lg:inset-[-3%]">
                <Image
                  src="/images/about/hero-light.webp"
                  alt="Golden light lines converging across a ceiling — conceptual imagery, not a ZenG facility"
                  fill
                  preload
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div
              aria-hidden
              className="ah-shade absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.55)_0%,rgba(14,16,19,0.08)_38%,rgba(14,16,19,0.1)_62%,rgba(14,16,19,0.72)_100%)] opacity-40"
            />

            {/* Full-bleed overlay: technical grid + labels */}
            <div aria-hidden className="ah-over pointer-events-none absolute inset-0 hidden text-paper lg:block">
              <div className="mx-auto grid h-full max-w-[1680px] grid-cols-12 gap-6 px-10">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="ah-over-line h-full origin-top border-l border-white/[0.09]" />
                ))}
              </div>
              <div className="absolute inset-x-10 top-[112px] flex justify-between">
                <span className="label text-[10.5px] text-white/80">Fig. 00 — Conceptual data hall</span>
                <span className="label text-[10.5px] text-white/60">Illustrative · Not a ZenG facility</span>
              </div>
              <div className="absolute inset-x-10 bottom-[120px] flex items-end justify-between">
                <p className="max-w-[18ch] text-[clamp(1.6rem,2.6vw,2.8rem)] font-medium leading-[1] tracking-[-0.04em]">
                  Compute. Power. Cooling. Network.
                </p>
                <span className="label flex items-center gap-2 text-[10.5px] text-white/70">
                  01 / The origin <span className="h-1.5 w-1.5 bg-signal" />
                </span>
              </div>
            </div>

            <figcaption className="label absolute bottom-4 left-4 text-[10px] text-white/75 lg:hidden">
              Fig. 00 — Conceptual. Not a ZenG facility.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function ArrowDown({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={className}>
      <path d="M6 1.5v9M2.5 7 6 10.5 9.5 7" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
