"use client";

import { useEffect, useId, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { HallVisual, RackVisual, RouteVisual, TicketVisual, MigrationVisual, GpuVisual, TelecomVisual } from "./dc-visuals";
import { RagVisual, AgentVisual, MvpVisual, GatesVisual } from "./ai-visuals";

export type StepItem = { t: string; d: string };
export type VisualKind = "hall" | "rack" | "route" | "ticket" | "migration" | "gpu" | "telecom" | "rag" | "agent" | "mvp" | "gates";

const VISUALS: Record<VisualKind, (p: { step: number }) => React.ReactElement> = {
  hall: HallVisual,
  rack: RackVisual,
  route: RouteVisual,
  ticket: TicketVisual,
  migration: MigrationVisual,
  gpu: GpuVisual,
  telecom: TelecomVisual,
  rag: RagVisual,
  agent: AgentVisual,
  mvp: MvpVisual,
  gates: GatesVisual,
};

/**
 * Step list + live illustration. Auto-advances while in view until the visitor
 * picks a step (never under reduced motion). Keyboard: arrows move between steps.
 */
export default function Stepper({ kind, steps, dark = false, caption }: { kind: VisualKind; steps: StepItem[]; dark?: boolean; caption?: string }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const Visual = VISUALS[kind];

  useEffect(() => {
    if (!auto || prefersReducedMotion() || !box.current) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearInterval(timer);
        if (e.isIntersecting) timer = window.setInterval(() => setStep((s) => (s + 1) % steps.length), 3400);
      },
      { threshold: 0.45 }
    );
    io.observe(box.current);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [auto, steps.length]);

  const pick = (i: number) => {
    setAuto(false);
    setStep(i);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n = (step + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + steps.length) % steps.length;
    pick(n);
    document.getElementById(`${id}-tab-${n}`)?.focus();
  };

  return (
    <div ref={box} className="grid gap-6 lg:grid-cols-12 lg:gap-6">
      <div role="tablist" aria-orientation="vertical" aria-label="Steps" onKeyDown={onKey} className="order-2 lg:order-1 lg:col-span-4">
        {steps.map((s, i) => {
          const on = i === step;
          return (
            <button
              key={s.t}
              id={`${id}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              className={`zi-step group relative block w-full border-t py-4 text-left ${dark ? "border-white/15" : "border-line"} ${i === steps.length - 1 ? "border-b" : ""}`}
            >
              <span
                aria-hidden
                className={`zi-step-bar absolute left-0 top-[-1px] h-[2px] w-full origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo`}
              />
              <span className="flex items-center gap-4">
                <span
                  className={`zi-step-n grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-[11px] transition-colors duration-300 ${
                    dark ? "border-white/25 text-white/80" : "border-ink/20"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`zi-step-t text-[17px] font-medium tracking-[-0.02em] transition-colors ${dark ? (on ? "!text-paper" : "text-white/60") : on ? "" : "text-ink/55"}`}>
                  {s.t}
                </span>
              </span>
              <span
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              >
                <span className={`overflow-hidden pl-12 text-[14.5px] leading-[1.5] ${dark ? "text-white/65" : "text-ink/65"}`}>
                  <span className="block pt-2">{s.d}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <figure
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${step}`}
        className={`zi-grid-bg relative order-1 overflow-hidden rounded-[22px] border lg:order-2 lg:col-span-8 ${dark ? "border-white/10 bg-ink-2" : "border-line bg-card"}`}
      >
        {/* Phones: keep labels readable by giving the drawing a minimum width and letting it pan sideways. */}
        <div className="overflow-x-auto overscroll-x-contain sm:overflow-visible">
          <div className="relative aspect-[8/5.4] w-[640px] max-w-none sm:w-full lg:aspect-auto lg:h-[min(64vh,580px)] lg:min-h-[420px]">
            <Visual step={step} />
          </div>
        </div>
        <p className={`label px-4 pt-2 text-[9.5px] sm:hidden ${dark ? "text-white/45" : "text-mute"}`}>Swipe to explore the diagram →</p>
        <figcaption className={`label flex items-center justify-between gap-4 border-t px-4 py-3 text-[10px] ${dark ? "border-white/10 text-white/50" : "border-line text-mute"}`}>
          <span>
            Step {String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")} · {steps[step].t}
          </span>
          <span className="hidden sm:inline">{caption ?? "Illustrative diagram"}</span>
        </figcaption>
      </figure>
    </div>
  );
}
