"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { MaskLines } from "@/components/infrastructure/ui";
import { Head, revealHead } from "@/components/industries/parts";
import { CONTACT } from "./config";

type Row = { n: string; label: string; value: string; href?: string };

export default function DirectConnection() {
  const root = useRef<HTMLElement>(null);

  // Email and phone show only once approved and configured (see config.ts).
  const rows: Row[] = [
    CONTACT.email
      ? { n: "01", label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` }
      : { n: "01", label: "Email", value: "Use the inquiry form" , href: "#inquiry" },
    ...(CONTACT.phone ? [{ n: "02", label: "Phone", value: CONTACT.phone, href: `tel:${CONTACT.phoneHref}` }] : []),
    { n: CONTACT.phone ? "03" : "02", label: "Market", value: "United States" },
    { n: CONTACT.phone ? "04" : "03", label: "Business focus", value: "AI Infrastructure & Advanced Computing" },
  ];

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(root.current, { backgroundColor: "#ecece9" }, { backgroundColor: "#0e1013", ease: "none", scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 45%", scrub: 0.5 } });
      gsap.utils.toArray<HTMLElement>(".cp-row", root.current).forEach((r, i) => {
        gsap.fromTo(r.querySelector(".cp-rule"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".cp-list", start: `top ${88 - i * 6}%`, end: `top ${62 - i * 6}%`, scrub: 0.6 } });
        gsap.fromTo(r.querySelectorAll(".cp-in"), { opacity: 0, y: 22 }, { opacity: 1, y: 0, stagger: 0.06, ease: "none", scrollTrigger: { trigger: ".cp-list", start: `top ${90 - i * 6}%`, end: `top ${66 - i * 6}%`, scrub: 0.6 } });
      });
    },
    { scope: root }
  );

  const onHash = (e: React.MouseEvent, href?: string) => {
    if (href !== "#inquiry") return;
    e.preventDefault();
    import("@/components/SmoothScroll").then((m) => m.scrollToTarget("#inquiry"));
  };

  return (
    <section id="direct" ref={root} aria-labelledby="dc-title" className="relative bg-ink py-[14vh] text-paper md:py-[18vh]">
      <div aria-hidden className="fine-grid pointer-events-none absolute inset-0 opacity-[0.05] invert" />
      <div className="relative mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="02 / Direct connection" meta="ZenG · United States" dark />
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="dc-title" className="text-[clamp(2.6rem,6.4vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.058em] lg:col-span-8">
            <MaskLines lines={["Good conversations.", "Greater possibilities."]} cls="ind-line" muted="text-white/45" />
          </h2>
          <p className="ind-fade max-w-[44ch] text-[clamp(15px,1.1vw,17.5px)] leading-[1.55] text-white/65 lg:col-span-4 lg:pb-3">
            Whether you are exploring infrastructure development, advanced computing requirements, or potential strategic
            partnerships, ZenG welcomes conversations about the future of intelligent infrastructure in the United States.
          </p>
        </div>

        <ul className="cp-list mt-16 md:mt-24">
          {rows.map((r) => {
            const inner = (
              <>
                <span aria-hidden className="cp-rule absolute left-0 right-0 top-0 h-px origin-left bg-white/20" />
                <span className="cp-in font-mono text-[12px] text-signal">{r.n}</span>
                <span className="cp-in label text-[10px] text-[#9aa4af]">{r.label}</span>
                <span className="cp-in min-w-0 break-words text-[clamp(1.5rem,3.6vw,3.8rem)] font-medium leading-[1.02] tracking-[-0.045em]">
                  {r.href ? (
                    <span className="roll">
                      <span>{r.value}</span>
                      <span aria-hidden>{r.value}</span>
                    </span>
                  ) : (
                    r.value
                  )}
                </span>
                <span aria-hidden className={`cp-in cp-arrow justify-self-end text-[22px] ${r.href ? "text-white/45" : "text-white/15"}`}>
                  ↗
                </span>
              </>
            );
            const cls = "cp-row group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-2 py-7 md:grid-cols-[3rem_12rem_1fr_auto] md:gap-6 md:py-9";
            return (
              <li key={r.label}>
                {r.href ? (
                  <a href={r.href} onClick={(e) => onHash(e, r.href)} className={`${cls} ind-focus`}>
                    {inner}
                  </a>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
