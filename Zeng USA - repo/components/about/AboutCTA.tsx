"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ArrowUpRight } from "@/components/Nav";
import ZengMark from "@/components/ZengMark";
import Magnetic from "@/components/ui/Magnetic";

/* Orbital engineering diagram: construction lines, tilted orbits, travelling nodes. */
function Orbits() {
  const ticks = Array.from({ length: 48 }, (_, i) => i * 7.5);
  const rad = (a: number) => (a * Math.PI) / 180;
  const q = (n: number) => Math.round(n * 100) / 100; // identical on server and client
  return (
    <svg viewBox="0 0 1000 380" className="h-full w-full overflow-visible" aria-hidden>
      <g fill="none" strokeWidth="1">
        <path className="cta-draw" pathLength={1} d="M0 190H1000" stroke="rgba(14,16,19,0.18)" />
        <path className="cta-draw" pathLength={1} d="M500 0V380" stroke="rgba(14,16,19,0.12)" strokeDasharray="0.006 0.01" />
        <circle className="cta-draw" pathLength={1} cx="500" cy="190" r="170" stroke="rgba(14,16,19,0.16)" />
        <circle className="cta-draw" pathLength={1} cx="500" cy="190" r="118" stroke="rgba(14,16,19,0.28)" />
        <circle className="cta-draw" pathLength={1} cx="500" cy="190" r="66" stroke="rgba(14,16,19,0.4)" />
        {/* Side construction circles */}
        <circle className="cta-draw" pathLength={1} cx="180" cy="190" r="56" stroke="rgba(14,16,19,0.14)" />
        <circle className="cta-draw" pathLength={1} cx="820" cy="190" r="56" stroke="rgba(14,16,19,0.14)" />
        <path className="cta-draw" pathLength={1} d="M236 190H332M668 190H764" stroke="#ff5a1f" />
      </g>
      <g stroke="rgba(14,16,19,0.35)" strokeWidth="0.8">
        {ticks.map((a) => (
          <line
            key={a}
            className="cta-tick"
            x1={q(500 + 170 * Math.cos(rad(a)))}
            y1={q(190 + 170 * Math.sin(rad(a)))}
            x2={q(500 + (a % 45 === 0 ? 184 : 177) * Math.cos(rad(a)))}
            y2={q(190 + (a % 45 === 0 ? 184 : 177) * Math.sin(rad(a)))}
          />
        ))}
      </g>
      {/* Tilted orbits — nodes ride them by rotating inside a squashed frame */}
      {[
        { rot: -14, sy: 0.32, r: 250, cls: "cta-orbit", node: "#ff5a1f" },
        { rot: 18, sy: 0.26, r: 300, cls: "cta-orbit-r", node: "#0e1013" },
      ].map((o, i) => (
        <g key={i} transform={`translate(500 190) rotate(${o.rot}) scale(1 ${o.sy})`}>
          <circle className="cta-draw" pathLength={1} r={o.r} fill="none" stroke="rgba(14,16,19,0.3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <g className={o.cls}>
            <circle r={o.r} fill="none" stroke="none" />
            <rect x={o.r - 6} y={-6 / o.sy} width="12" height={12 / o.sy} fill={o.node} />
          </g>
        </g>
      ))}
      <g className="cta-node">
        <circle cx="180" cy="190" r="5" fill="#0e1013" />
        <circle cx="820" cy="190" r="5" fill="#0e1013" />
        <rect x="329" y="186" width="8" height="8" fill="#ff5a1f" />
        <rect x="663" y="186" width="8" height="8" fill="#ff5a1f" />
      </g>
      <text x="16" y="178" className="font-mono" fontSize="10" letterSpacing="1.5" fill="rgba(14,16,19,0.45)">
        SYS / 06
      </text>
      <text x="984" y="178" textAnchor="end" className="font-mono" fontSize="10" letterSpacing="1.5" fill="rgba(14,16,19,0.45)">
        NEXT →
      </text>
    </svg>
  );
}

export default function AboutCTA() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".cta-row > *",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".cta-row", start: "top 92%", end: "top 70%", scrub: 0.6 } }
      );
      // Technical lines draw into position
      gsap.fromTo(
        ".cta-draw",
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          stagger: 0.05,
          ease: "power2.out",
          scrollTrigger: { trigger: ".cta-art", start: "top 88%", end: "bottom 50%", scrub: 0.8 },
        }
      );
      gsap.fromTo(
        ".cta-tick",
        { opacity: 0 },
        { opacity: 1, stagger: 0.01, ease: "none", scrollTrigger: { trigger: ".cta-art", start: "top 70%", end: "bottom 50%", scrub: 0.6 } }
      );
      gsap.fromTo(
        [".cta-node", ".cta-core"],
        { scale: 0, transformOrigin: "50% 50%" },
        { scale: 1, ease: "back.out(2)", stagger: 0.1, scrollTrigger: { trigger: ".cta-art", start: "top 65%", end: "center 50%", scrub: 0.6 } }
      );
      // Headline: masked lines
      gsap.fromTo(
        ".cta-line",
        { yPercent: 112 },
        { yPercent: 0, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".cta-title", start: "top 90%", end: "top 50%", scrub: 0.7 } }
      );
      gsap.fromTo(
        ".cta-sub",
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: ".cta-sub", start: "top 95%", end: "top 70%", scrub: 0.6 } }
      );
      gsap.fromTo(
        ".cta-btn",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, stagger: 0.12, ease: "power2.out", scrollTrigger: { trigger: ".cta-btns", start: "top 98%", end: "top 78%", scrub: 0.6 } }
      );
    },
    { scope: root }
  );

  return (
    <section id="about-next" ref={root} aria-labelledby="cta-title" className="relative overflow-x-clip pb-[16vh] pt-[14vh] md:pt-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="cta-row flex items-center justify-between border-t border-line pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> 06 / What&apos;s next
          </p>
          <p className="label text-mute">Start a conversation</p>
        </div>

        <div className="cta-art relative mx-auto mt-14 aspect-[1000/380] w-full max-w-[1100px] md:mt-20">
          <Orbits />
          <div className="cta-core absolute left-1/2 top-1/2 grid aspect-square w-[8.5%] min-w-[44px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white p-[1.8%] shadow-[0_0_0_2px_#ff5a1f,0_14px_40px_-12px_rgba(255,90,31,0.6)]">
            <ZengMark className="h-full w-full" />
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center text-center md:mt-16">
          <h2
            id="cta-title"
            className="cta-title text-[clamp(2.5rem,7.2vw,8rem)] font-medium leading-[0.93] tracking-[-0.055em]"
          >
            <span className="ab-mask">
              <span className="cta-line">Tomorrow isn&apos;t waiting. </span>
            </span>
            <span className="ab-mask">
              <span className="cta-line text-mute">
                Neither should <span className="text-signal">infrastructure.</span>
              </span>
            </span>
          </h2>

          <p className="cta-sub mt-8 max-w-[42ch] text-[clamp(16px,1.3vw,20px)] leading-[1.5] text-ink/75 md:mt-10">
            Let&apos;s start a conversation about the infrastructure behind your next big idea.
          </p>

          <div className="cta-btns mt-10 flex flex-wrap items-center justify-center gap-3">
            <div className="cta-btn">
              <Magnetic>
                <Link
                  href="/contact#inquiry"
                  className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
                  />
                  <span className="roll relative">
                    <span>Let&apos;s Build What&apos;s Next</span>
                    <span aria-hidden>Let&apos;s Build What&apos;s Next</span>
                  </span>
                  <span className="relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                    <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                  </span>
                </Link>
              </Magnetic>
            </div>
            <div className="cta-btn">
              <Magnetic>
                <Link
                  href="/infrastructure"
                  className="group inline-flex h-14 items-center rounded-full border border-ink/20 px-6 text-[15px] font-medium transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper"
                >
                  <span className="roll">
                    <span>Explore Infrastructure</span>
                    <span aria-hidden>Explore Infrastructure</span>
                  </span>
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
