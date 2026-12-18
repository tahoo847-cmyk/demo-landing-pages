"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/photos";
import { shapeStyle, type ShapeKey } from "@/components/hero/tiles";

type Stage = { n: string; title: string; text: string; photo: PhotoKey; shape: ShapeKey };

const STAGES: Stage[] = [
  {
    n: "01",
    title: "Infrastructure Planning",
    text: "Understanding computing requirements, capacity demands and infrastructure objectives.",
    photo: "city",
    shape: "sq",
  },
  {
    n: "02",
    title: "Architecture & Engineering",
    text: "Planning the integration of computing hardware, power, cooling and networking systems.",
    photo: "cooling",
    shape: "arch",
  },
  {
    n: "03",
    title: "Infrastructure Development",
    text: "Developing infrastructure environments aligned with technical and operational requirements.",
    photo: "corridor",
    shape: "qtl",
  },
  {
    n: "04",
    title: "Future Scalability",
    text: "Planning for evolving computing demands and long-term infrastructure expansion.",
    photo: "floor",
    shape: "circle",
  },
];

const BG = ["#ecece9", "#e5e6e2", "#ecece9", "#e5e6e2"];

export default function Approach() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const steps = gsap.utils.toArray<HTMLElement>(".ap-step");
      const imgs = gsap.utils.toArray<HTMLElement>(".ap-img");
      let current = -1;

      const go = (i: number, instant = false) => {
        if (i === current) return;
        current = i;
        const d = instant || reduce ? 0 : 0.9;
        const s = STAGES[i];
        // One shared visual transforms between stages: its outline morphs through the brand shapes.
        gsap.to(".ap-shape", { ...shapeStyle(s.shape), duration: d, ease: "power3.inOut", overwrite: "auto" });
        imgs.forEach((img, k) =>
          gsap.to(img, {
            opacity: k === i ? 1 : 0,
            scale: k === i ? 1 : 1.12,
            duration: d,
            ease: "power2.inOut",
            overwrite: "auto",
          })
        );
        gsap.to(".ap-digits", { yPercent: (-100 / STAGES.length) * i, duration: d, ease: "power3.inOut", overwrite: "auto" });
        gsap.to(".ap-names", { yPercent: (-100 / STAGES.length) * i, duration: d, ease: "power3.inOut", overwrite: "auto" });
        gsap.to(".ap-progress", { scaleX: (i + 1) / STAGES.length, duration: d, ease: "power2.out", overwrite: "auto" });
        gsap.to(".ap-bg", { backgroundColor: BG[i], duration: d, overwrite: "auto" });
        steps.forEach((st, k) =>
          gsap.to(st, { opacity: k === i ? 1 : 0.32, duration: d * 0.6, overwrite: "auto" })
        );
        steps.forEach((st, k) =>
          gsap.to(st.querySelector(".ap-mark"), {
            scaleX: k === i ? 1 : 0,
            duration: d,
            ease: "power3.inOut",
            overwrite: "auto",
          })
        );
      };

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        go(0, true);
        const triggers = steps.map((st, i) =>
          ScrollTrigger.create({
            trigger: st,
            start: "top 58%",
            end: "bottom 58%",
            onToggle: (self) => self.isActive && go(i),
          })
        );
        if (!reduce) {
          gsap.fromTo(
            ".ap-img-inner",
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
          gsap.fromTo(
            ".ap-visual",
            { clipPath: "inset(16% 16% 16% 16% round 32px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 0px)",
              ease: "power2.out",
              scrollTrigger: { trigger: ".ap-visual", start: "top 95%", end: "top 55%", scrub: 0.6 },
            }
          );
        }
        return () => {
          triggers.forEach((t) => t.kill());
          current = -1;
        };
      });

      if (!reduce) {
        gsap.fromTo(
          ".ap-head > *",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: ".ap-head", start: "top 90%", end: "top 55%", scrub: 0.6 },
          }
        );
        mm.add("(max-width: 1023px)", () => {
          steps.forEach((st) =>
            gsap.fromTo(
              st,
              { opacity: 0, y: 36 },
              {
                opacity: 1,
                y: 0,
                ease: "power2.out",
                scrollTrigger: { trigger: st, start: "top 92%", end: "top 62%", scrub: 0.6 },
              }
            )
          );
        });
      }
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="approach" ref={root} aria-labelledby="approach-title" className="relative isolate py-[12vh] md:py-[14vh]">
      <div aria-hidden className="ap-bg absolute inset-0 -z-10 bg-paper" />

      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> Our approach
          </p>
          <p className="label text-mute">04 / Approach</p>
        </div>

        <div className="mt-10 grid gap-y-10 md:mt-14 lg:grid-cols-12 lg:gap-x-6">
          {/* ---------- Sticky column ---------- */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[96px] lg:flex lg:h-[calc(100svh-210px)] lg:flex-col lg:justify-between">
              <div className="ap-head">
                <h2
                  id="approach-title"
                  className="text-[clamp(2.3rem,4.6vw,5.2rem)] font-medium leading-[0.96] tracking-[-0.048em]"
                >
                  Designed for Performance.
                  <span className="block text-ink/45">
                    Built for <span className="text-signal">Scale.</span>
                  </span>
                </h2>
                <p className="mt-6 max-w-[42ch] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-ink/75">
                  Our approach brings together the essential elements of modern computing infrastructure, from initial
                  planning to scalable infrastructure development.
                </p>
              </div>

              {/* Shared stage visual (desktop) */}
              <div aria-hidden className="mt-8 hidden items-end gap-5 lg:flex">
                <div className="ap-visual relative aspect-square w-[min(62%,40vh)] shrink-0">
                  <div className="ap-shape absolute inset-0 overflow-hidden bg-ink-2" style={shapeStyle("sq")}>
                    {STAGES.map((s, i) => (
                      <div key={s.n} className="ap-img absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
                        <div className="ap-img-inner absolute inset-[-8%]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={photoSrc(s.photo, 900, 900)} alt="" className="h-full w-full object-cover" loading="lazy" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="min-w-0 flex-1 pb-1">
                  <div className="flex items-baseline font-mono text-[clamp(3.4rem,6vw,6.4rem)] leading-none tracking-[-0.06em]">
                    <span>0</span>
                    <span className="relative inline-block h-[1em] overflow-hidden">
                      <span className="ap-digits flex flex-col">
                        {STAGES.map((s) => (
                          <span key={s.n} className="block h-[1em] text-signal">
                            {s.n[1]}
                          </span>
                        ))}
                      </span>
                    </span>
                  </div>
                  <div className="mt-3 h-[2.6em] overflow-hidden text-[15px] font-medium leading-[1.3]">
                    <div className="ap-names flex flex-col">
                      {STAGES.map((s) => (
                        <span key={s.n} className="block h-[2.6em]">
                          {s.title}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="relative mt-4 h-px w-full bg-line">
                    <span className="ap-progress absolute inset-0 origin-left scale-x-[0.25] bg-ink" />
                  </div>
                  <p className="label mt-3 text-[10px] text-mute">Intended development approach</p>
                </div>
              </div>
            </div>
          </div>

          {/* ---------- Stages ---------- */}
          <ol className="lg:col-span-6 lg:col-start-7">
            {STAGES.map((s) => (
              <li key={s.n} className="ap-step border-t border-line py-8 lg:flex lg:min-h-[58vh] lg:items-center lg:py-0">
                <div className="grid w-full grid-cols-[auto_1fr] gap-x-5 gap-y-4 md:gap-x-8">
                  <span className="font-mono text-[13px] text-mute">{s.n}</span>
                  <div>
                    <span className="ap-mark mb-5 hidden h-[3px] w-12 origin-left scale-x-0 bg-signal lg:block" />
                    <h3 className="text-[clamp(1.7rem,3vw,3rem)] font-medium leading-[1.02] tracking-[-0.035em]">
                      {s.title}
                    </h3>
                    <p className="mt-4 max-w-[40ch] text-[clamp(15px,1.15vw,18px)] leading-[1.5] text-ink/75">{s.text}</p>
                    {/* Inline visual for small screens */}
                    <div className="mt-6 aspect-[16/10] w-full max-w-[520px] overflow-hidden bg-ink-2 lg:hidden" style={shapeStyle(s.shape === "circle" ? "arch" : s.shape)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photoSrc(s.photo, 900, 560)} alt={PHOTOS[s.photo].alt} className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
