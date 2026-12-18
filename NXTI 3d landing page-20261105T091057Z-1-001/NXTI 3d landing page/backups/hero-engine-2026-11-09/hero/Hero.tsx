"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { scrollToTarget } from "@/components/nav/scroll";
import { keys, stage, type Mode } from "./choreography";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HEADLINE = ["Accept Crypto.", "Settle in", "Local Currency."];
const STAGES = ["Digital asset input", "NxtFi orchestration core", "Local fiat settlement"];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const master = useRef<gsap.core.Timeline | null>(null);
  const lenis = useRef<Lenis | null>(null);
  const reduced = useRef(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  useGSAP(
    () => {
      ScrollTrigger.config({ ignoreMobileResize: true });
      const mm = gsap.matchMedia();

      mm.add(
        {
          any: "(min-width: 0px)",
          wide: "(min-width: 1024px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide, reduce } = ctx.conditions as { wide: boolean; reduce: boolean };
          const mode: Mode = wide ? "desktop" : "compact";
          const [k0, k1, k2, k3] = keys[mode];
          reduced.current = reduce;
          Object.assign(stage, k0, { dark: 0, engage: 0, signal: 0, motion: reduce ? 0 : 1, parallax: reduce ? 0 : 1 });

          const paint = gsap.utils.interpolate("#0f1614", "#eef2f0");
          const soft = gsap.utils.interpolate("rgba(15,22,20,0.66)", "rgba(238,242,240,0.62)");
          const tl = gsap.timeline({
            paused: reduce,
            defaults: { ease: "none" },
            onUpdate: () => {
              // Flips quickly so text never matches the backdrop as it passes through mid-grey.
              const flip = gsap.utils.clamp(0, 1, (stage.dark - 0.3) / 0.16);
              root.current?.style.setProperty("--fg", paint(flip));
              root.current?.style.setProperty("--fg-soft", soft(flip));
            },
          });

          tl.to(stage, { ...k1, duration: 0.3, ease: "sine.inOut" }, 0)
            .to(stage, { ...k2, duration: 0.4, ease: "power1.inOut" }, 0.3)
            .to(stage, { ...k3, duration: 0.3, ease: "power2.out" }, 0.7)
            .to(stage, { dark: 1, duration: 0.28, ease: "sine.inOut" }, 0.5)
            .to(stage, { engage: 1, duration: 0.45, ease: "power2.inOut" }, 0.35)
            .to(stage, { signal: 1, duration: 0.3, ease: "sine.inOut" }, 0.55)
            .to("[data-copy]", { autoAlpha: 0, y: -28, duration: 0.14, ease: "power1.in" }, 0.3)
            .to("[data-hint]", { autoAlpha: 0, duration: 0.06 }, 0.04)
            .to("[data-note]", { autoAlpha: 1, duration: 0.08 }, 0.92);

          master.current = tl;

          if (reduce) {
            tl.progress(0.2);
            return;
          }

          const instance = new Lenis({ lerp: 0.085 });
          lenis.current = instance;
          instance.on("scroll", ScrollTrigger.update);
          const tick = (time: number) => instance.raf(time * 1000);
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);

          ScrollTrigger.create({
            id: "hero",
            trigger: root.current,
            start: "top top",
            end: () => `+=${innerHeight * (wide ? 4 : 3.2)}`,
            pin: true,
            scrub: 0.9,
            animation: tl,
            anticipatePin: 1,
          });

          return () => {
            gsap.ticker.remove(tick);
            instance.destroy();
            lenis.current = null;
            master.current = null;
          };
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (reduced.current) {
        stage.reveal = 1;
        return;
      }
      gsap.to(".word > span", { y: 0, duration: 1.15, ease: "power3.out", stagger: 0.055, delay: 0.1 });
      gsap.to(".fade-in", { opacity: 1, duration: 0.9, ease: "power2.out", stagger: 0.1, delay: 0.75 });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!ready) return;
      ScrollTrigger.refresh();
      if (reduced.current) return;
      gsap.to(stage, { reveal: 1, duration: 2.8, ease: "power2.inOut", delay: 0.2 });
    },
    { dependencies: [ready], scope: root },
  );

  const explore = () => {
    const tl = master.current;
    if (reduced.current && tl) {
      tl.progress(tl.progress() > 0.5 ? 0.2 : 1);
      return;
    }
    const trigger = ScrollTrigger.getById("hero");
    if (trigger) lenis.current?.scrollTo(trigger.end, { duration: 3.2, easing: (t) => 1 - (1 - t) ** 3 });
  };

  return (
    <section ref={root} aria-label="NxtFi" data-ready={ready} className="hero relative h-svh w-full overflow-hidden bg-stone">
      <HeroCanvas onReady={onReady} />
      <div aria-hidden className="vignette pointer-events-none absolute inset-0" />
      <div aria-hidden className="loader absolute right-6 top-1/2 z-10 h-px w-[28vw] lg:right-[16vw]" />

      <div
        data-copy
        className="absolute inset-x-0 top-[13svh] z-10 px-6 lg:top-1/2 lg:w-[54vw] lg:-translate-y-1/2 lg:px-12"
      >
        <h1
          aria-label={HEADLINE.join(" ")}
          className="font-display text-[clamp(2.6rem,10.5vw,4.2rem)] leading-[1.03] font-light tracking-[-0.022em] lg:text-[min(5.5vw,11.5svh)]"
        >
          {HEADLINE.map((line) => (
            <span key={line} aria-hidden className="block">
              {line.split(" ").map((word, i) => (
                <span key={i} className="word mr-[0.24em]">
                  <span>{word}</span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="fade-in mt-5 max-w-[28rem] text-[0.98rem] leading-relaxed text-(--fg-soft) lg:mt-7 lg:text-lg">
          Building the infrastructure that connects digital asset transactions with local payment networks.
        </p>
        <div className="fade-in mt-6 flex flex-wrap gap-3 lg:mt-9">
          <button
            type="button"
            onClick={explore}
            className="cta inline-flex h-12 cursor-pointer items-center rounded-full bg-ink px-7 text-sm font-medium text-stone hover:bg-accent"
          >
            Explore NxtFi
          </button>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget("contact");
            }}
            className="cta inline-flex h-12 items-center rounded-full border border-current/25 px-7 text-sm font-medium hover:border-accent hover:text-accent"
          >
            Talk to us
          </a>
        </div>
      </div>

      <div data-hint aria-hidden className="absolute bottom-7 left-6 z-10 lg:left-12">
        <p className="fade-in font-mono text-[0.7rem] tracking-[0.14em] text-(--fg-soft) uppercase">Scroll</p>
      </div>

      <ol
        data-note
        aria-label="Payment flow"
        className="invisible absolute inset-x-6 bottom-8 z-10 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-[0.68rem] tracking-[0.12em] text-(--fg-soft) uppercase opacity-0"
      >
        {STAGES.map((s, i) => (
          <li key={s}>
            <span className="text-accent">0{i + 1}</span> {s}
          </li>
        ))}
      </ol>
    </section>
  );
}
