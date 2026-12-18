"use client";

import { gsap } from "@/lib/gsap";
import { SectionLabel } from "@/components/infrastructure/ui";

/** Section header rule: label on the left, technical metadata on the right. */
export function Head({ label, meta, dark = false }: { label: string; meta: string; dark?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 border-t pt-4 ${dark ? "border-white/15" : "border-line"}`}>
      <SectionLabel>{label}</SectionLabel>
      <p className={`label hidden text-right sm:block ${dark ? "text-white/45" : "text-mute"}`}>{meta}</p>
    </div>
  );
}

/** Infrastructure areas as editorial rows (number · title · description). */
export function AreaRows({ items, dark = false }: { items: [string, string][]; dark?: boolean }) {
  return (
    <ul className={`border-t ${dark ? "border-white/15" : "border-line"}`}>
      {items.map(([t, d], i) => (
        <li key={t} className="ind-row relative grid gap-2 py-5 md:grid-cols-[2.5rem_1fr_1.35fr] md:gap-6">
          <span aria-hidden className={`ind-rule absolute bottom-0 left-0 right-0 h-px origin-left ${dark ? "bg-white/15" : "bg-line"}`} />
          <span className="font-mono text-[12px] text-signal">0{i + 1}</span>
          <h3 className="text-[clamp(1.15rem,1.5vw,1.55rem)] font-medium leading-[1.1] tracking-[-0.03em]">{t}</h3>
          <p className={`text-[14.5px] leading-[1.55] ${dark ? "text-white/65" : "text-ink/70"}`}>{d}</p>
        </li>
      ))}
    </ul>
  );
}

/** Masked heading lines (.ind-line) and fading copy (.ind-fade) inside a section. */
export function revealHead(scope: HTMLElement) {
  const lines = scope.querySelectorAll(".ind-line");
  if (lines.length)
    gsap.fromTo(lines, { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: lines[0], start: "top 92%", end: "top 55%", scrub: 0.7 } });
  scope.querySelectorAll<HTMLElement>(".ind-fade").forEach((el) =>
    gsap.fromTo(el, { opacity: 0, y: 22 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 94%", end: "top 72%", scrub: 0.6 } })
  );
  scope.querySelectorAll<HTMLElement>(".ind-row").forEach((r) => {
    gsap.fromTo(r.querySelector(".ind-rule"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: r, start: "top 94%", end: "top 70%", scrub: 0.6 } });
    gsap.fromTo(r.querySelectorAll(":scope > :not(.ind-rule)"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.06, ease: "none", scrollTrigger: { trigger: r, start: "top 96%", end: "top 76%", scrub: 0.6 } });
  });
}
