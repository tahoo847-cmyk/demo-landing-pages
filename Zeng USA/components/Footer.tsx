"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";
import { PHOTO_CREDITS } from "@/lib/photos";
import { ArrowUpRight } from "@/components/Nav";
import { Mark } from "@/components/hero/TileGrid";

const NAV = [
  { label: "About", href: "#vision" },
  { label: "Infrastructure", href: "#infrastructure" },
  { label: "Our Approach", href: "#approach" },
  { label: "Industries", href: "#industries" },
  { label: "Ecosystem", href: "#ecosystem" },
  { label: "Contact", href: "#contact" },
];

const SERVICES = [
  "AI Data Center Development",
  "GPU Computing Infrastructure",
  "High-Performance Computing",
  "AI & ML Infrastructure",
  "Power, Cooling & Networking",
  "Scalable Computing Infrastructure",
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const [year, setYear] = useState(2026);
  useEffect(() => setYear(new Date().getFullYear()), []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".ft-letter",
        { yPercent: 105 },
        {
          yPercent: 0,
          stagger: 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ft-mark", start: "top 98%", end: "bottom 85%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".ft-col",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".ft-cols", start: "top 95%", end: "top 70%", scrub: 0.6 },
        }
      );
    },
    { scope: root }
  );

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  const link =
    "group inline-flex text-[14.5px] text-white/70 transition-colors hover:text-paper";

  return (
    <footer ref={root} className="relative overflow-hidden bg-ink pb-8 text-paper lg:pb-28">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="ft-cols grid gap-10 border-t border-white/15 pt-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          <div className="ft-col lg:col-span-4">
            <p className="flex items-center gap-2.5">
              <Mark className="h-6 w-6 text-paper" />
              <span className="text-[17px] font-semibold tracking-[0.02em]">ZENG</span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-white/50">USA</span>
            </p>
            <p className="mt-5 max-w-[36ch] text-[14.5px] leading-[1.55] text-white/60">
              An emerging U.S. infrastructure development company focused on AI data centers, GPU computing and the
              power, cooling and networking systems behind them.
            </p>
            <p className="label mt-6 flex items-center gap-2 text-[10.5px] text-white/50">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" /> Developing infrastructure across the United States
            </p>
          </div>

          <nav aria-label="Footer" className="ft-col lg:col-span-2 lg:col-start-5">
            <p className="label mb-5 text-[10.5px] text-white/40">Navigate</p>
            <ul className="flex flex-col gap-2.5">
              {NAV.map((n) => (
                <li key={n.label}>
                  <a href={n.href} onClick={go(n.href)} className={link}>
                    <span className="roll">
                      <span>{n.label}</span>
                      <span aria-hidden>{n.label}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ft-col lg:col-span-3">
            <p className="label mb-5 text-[10.5px] text-white/40">Infrastructure</p>
            <ul className="flex flex-col gap-2.5">
              {SERVICES.map((s) => (
                <li key={s}>
                  <a href="#infrastructure" onClick={go("#infrastructure")} className={link}>
                    <span className="roll">
                      <span>{s}</span>
                      <span aria-hidden>{s}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ft-col lg:col-span-3">
            <p className="label mb-5 text-[10.5px] text-white/40">Business inquiries</p>
            <a
              href="#contact"
              onClick={go("#inquiry")}
              className="group inline-flex items-center gap-3 text-[clamp(1.3rem,1.8vw,1.8rem)] font-medium tracking-[-0.02em]"
            >
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out-expo group-hover:bg-[length:100%_1px]">
                Start a conversation
              </span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-signal text-ink transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                <ArrowUpRight />
              </span>
            </a>
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              className="label mt-8 flex items-center gap-2 text-[10.5px] text-white/50 transition-colors hover:text-paper"
            >
              Back to top <span aria-hidden>↑</span>
            </button>
          </div>
        </div>

        {/* Oversized wordmark */}
        <p aria-hidden className="ft-mark mt-16 flex select-none justify-between overflow-hidden text-[clamp(4.5rem,21vw,22rem)] font-semibold leading-[0.8] tracking-[-0.06em] md:mt-24">
          {"ZENG USA".split("").map((c, i) => (
            <span key={i} className={`ft-letter inline-block ${c === " " ? "w-[0.2em]" : ""} ${i > 4 ? "text-signal" : ""}`}>
              {c === " " ? " " : c}
            </span>
          ))}
        </p>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-5 text-[12px] text-white/45 md:flex-row md:items-start md:justify-between">
          <p>© {year} Zeng USA. All rights reserved.</p>
          <p className="max-w-[90ch] md:text-right">
            Conceptual photography via Unsplash — {PHOTO_CREDITS.join(", ")}. Images do not depict Zeng USA facilities.
          </p>
        </div>
      </div>
    </footer>
  );
}
