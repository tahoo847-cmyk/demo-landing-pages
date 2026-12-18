"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel, MaskLines } from "./ui";

const SYSTEMS: { key: string; name: string; head: string; text: string; photo: PhotoKey; notes: { x: number; y: number; t: string }[] }[] = [
  {
    key: "power",
    name: "Power",
    head: "Energy behind intelligence.",
    text: "Power infrastructure planning focused on the electrical demands of high-density computing environments.",
    photo: "substation",
    notes: [
      { x: 30, y: 34, t: "Utility interface" },
      { x: 62, y: 58, t: "Transformation & distribution" },
      { x: 78, y: 28, t: "Redundant supply paths" },
    ],
  },
  {
    key: "cooling",
    name: "Cooling",
    head: "Precision thermal management.",
    text: "Cooling strategies designed around the thermal requirements of advanced computing infrastructure.",
    photo: "cooling",
    notes: [
      { x: 26, y: 40, t: "Heat rejection" },
      { x: 58, y: 30, t: "Air & liquid loops" },
      { x: 72, y: 66, t: "Thermal density planning" },
    ],
  },
  {
    key: "networking",
    name: "Networking",
    head: "Connected by design.",
    text: "Connectivity architecture focused on distributed workloads and data-intensive computing environments.",
    photo: "fiber",
    notes: [
      { x: 34, y: 30, t: "Optical connectivity" },
      { x: 66, y: 50, t: "High-density cabling" },
      { x: 40, y: 70, t: "Distributed fabric" },
    ],
  },
];

// Each system reveals through its own geometric mask.
const MASK_FROM = [
  "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)",
  "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)",
  "polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)",
];
const MASK_TO = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";

export default function CriticalSystems() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const pinST = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);

  const show = (i: number, animate = true) => {
    const section = root.current;
    if (!section || i === activeRef.current) return;
    const prev = activeRef.current;
    activeRef.current = i;
    setActive(i);
    const reduce = prefersReducedMotion() || !animate;
    const layers = gsap.utils.toArray<HTMLElement>(".sy-layer", section);
    layers.forEach((l, k) => gsap.set(l, { zIndex: k === i ? 3 : k === prev ? 2 : 1 }));
    const next = layers[i];
    gsap.killTweensOf([next, next.querySelector("img")]);
    const settle = () => layers.forEach((l, k) => k !== activeRef.current && gsap.set(l, { autoAlpha: 0 }));
    gsap.set(next, { autoAlpha: 1 });
    if (reduce) {
      gsap.set(next, { clipPath: MASK_TO });
      settle();
    } else {
      gsap.fromTo(next, { clipPath: MASK_FROM[i] }, { clipPath: MASK_TO, duration: 1.1, ease: "expo.inOut", onComplete: settle });
      gsap.fromTo(next.querySelector("img"), { scale: 1.25, rotate: i === 1 ? 0 : i === 0 ? -1.5 : 1.5 }, { scale: 1.05, rotate: 0, duration: 1.6, ease: "expo.out" });
      gsap.fromTo(next.querySelectorAll(".sy-note"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.6, delay: 0.55, ease: "power2.out" });
      gsap.fromTo(section.querySelectorAll(`.sy-copy-${i} > *`), { opacity: 0, y: 18 }, { opacity: 1, y: 0, stagger: 0.07, duration: 0.7, ease: "power3.out" });
    }
  };

  useGSAP(
    () => {
      const section = root.current!;
      gsap.set(".sy-layer", { clipPath: MASK_TO, autoAlpha: 0 });
      gsap.set(".sy-layer:first-child", { autoAlpha: 1 });
      if (prefersReducedMotion()) return;
      gsap.fromTo(".sy-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".sy-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".sy-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".sy-head", start: "top 82%", end: "top 50%", scrub: 0.6 } });
      gsap.fromTo(".sy-stage", { clipPath: "inset(8% 6% 8% 6% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.out", scrollTrigger: { trigger: ".sy-stage", start: "top 95%", end: "top 45%", scrub: 0.6 } });
      gsap.fromTo(".sy-persp", { rotateX: 7, y: 30 }, { rotateX: 0, y: 0, ease: "none", scrollTrigger: { trigger: ".sy-stage", start: "top bottom", end: "top 35%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        pinST.current = ScrollTrigger.create({
          trigger: ".sy-pin",
          start: "top top",
          end: "+=200%",
          pin: true,
          scrub: true,
          onUpdate: (st) => {
            gsap.set(".sy-prog", { scaleX: st.progress });
            const i = Math.min(SYSTEMS.length - 1, Math.floor(st.progress * SYSTEMS.length));
            show(i);
          },
        });
        return () => {
          pinST.current = null;
          delete section.dataset.mode;
        };
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  // Manual selection: on desktop, move the pinned scroll to that system's range so both stay in sync.
  const select = (i: number) => {
    const st = pinST.current;
    if (st) {
      const y = st.start + ((i + 0.5) / SYSTEMS.length) * (st.end - st.start);
      scrollToTarget(Math.round(y));
    } else show(i);
  };

  return (
    <section id="critical-systems" ref={root} aria-labelledby="sy-title" className="relative bg-paper-2">
      <div className="sy-pin relative lg:h-[100svh] lg:min-h-[700px]">
        <div className="mx-auto grid h-full max-w-[1680px] gap-10 px-5 py-[14vh] md:px-10 lg:grid-cols-12 lg:gap-8 lg:py-0">
          <div className="sy-head flex flex-col lg:col-span-5 lg:h-full lg:pb-[11vh] lg:pt-[118px]">
            <div className="sy-fade flex items-center justify-between border-t border-line pt-4">
              <SectionLabel>05 / Critical systems</SectionLabel>
            </div>
            <h2 id="sy-title" className="sy-title mt-7 text-[clamp(2.3rem,3.9vw,4.6rem)] font-medium leading-[0.94] tracking-[-0.05em]">
              <MaskLines lines={["The systems behind", "the system."]} cls="sy-line" />
            </h2>
            <p className="sy-fade mt-6 max-w-[46ch] text-[clamp(14.5px,1.05vw,17px)] leading-[1.55] text-ink/75">
              Advanced computing infrastructure relies on the critical systems that support it. ZenG&apos;s integrated
              infrastructure direction considers power, thermal management, and networking as essential foundations of
              scalable computing.
            </p>

            {/* Tabs */}
            <div role="tablist" aria-label="Critical systems" className="sy-fade mt-8 grid grid-cols-3 gap-2 lg:mt-auto">
              {SYSTEMS.map((s, i) => (
                <button
                  key={s.key}
                  role="tab"
                  id={`sy-tab-${s.key}`}
                  aria-selected={active === i}
                  aria-controls="sy-panel"
                  onClick={() => select(i)}
                  className="ix-tab group text-left outline-offset-4"
                >
                  <span className="relative block h-[2px] bg-ink/12">
                    <span
                      className={`absolute inset-0 origin-left bg-signal transition-transform duration-700 ease-out-expo ${active >= i ? "scale-x-100" : "scale-x-0"}`}
                    />
                  </span>
                  <span className="mt-3 flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-signal">0{i + 1}</span>
                    <span className="ix-tab-title roll text-[clamp(1rem,1.3vw,1.3rem)] font-medium tracking-[-0.02em] transition-colors">
                      <span>{s.name}</span>
                      <span aria-hidden>{s.name}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div id="sy-panel" role="tabpanel" aria-labelledby={`sy-tab-${SYSTEMS[active].key}`} className="relative mt-6 min-h-[8.5rem]">
              {SYSTEMS.map((s, i) => (
                <div key={s.key} className={`sy-copy-${i} ${active === i ? "" : "hidden"}`}>
                  <h3 className="text-[clamp(1.5rem,2.1vw,2.3rem)] font-medium leading-[1.04] tracking-[-0.035em]">{s.head}</h3>
                  <p className="mt-3 max-w-[44ch] text-[14.5px] leading-[1.5] text-ink/70">{s.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 hidden h-[2px] bg-ink/10 lg:block" aria-hidden>
              <span className="sy-prog block h-full origin-left scale-x-0 bg-signal" />
            </div>
          </div>

          <div className="relative lg:col-span-7 lg:h-full lg:pb-[11vh] lg:pt-[118px]" style={{ perspective: "1400px" }}>
            <div className="sy-persp relative h-full">
              <div className="sy-stage relative aspect-[4/3] overflow-hidden bg-ink lg:aspect-auto lg:h-full">
                {SYSTEMS.map((s, i) => (
                  <div key={s.key} className="sy-layer absolute inset-0 overflow-hidden" style={{ zIndex: i === 0 ? 3 : 1 }}>
                    <img src={photoSrc(s.photo, 1500, 1150)} alt={PHOTOS[s.photo].alt} loading="lazy" className="h-full w-full scale-[1.05] object-cover" />
                    <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,16,19,0.25)_0%,rgba(14,16,19,0)_35%,rgba(14,16,19,0.55)_100%)]" />
                    <div aria-hidden className="absolute inset-0 hidden sm:block">
                      {s.notes.map((n) => (
                        <div key={n.t} className="sy-note absolute" style={{ left: `${n.x}%`, top: `${n.y}%` }}>
                          <span className="ix-pin left-0 top-0" />
                          <span className="label absolute left-4 top-0 -translate-y-1/2 whitespace-nowrap bg-ink/55 px-2 py-1 text-[9.5px] text-white/90 backdrop-blur-sm">
                            {n.t}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="label absolute bottom-4 left-4 z-10 text-[10px] text-white/80">
                      <span className="text-signal">0{i + 1}</span> {s.name} — illustrative photography
                    </p>
                  </div>
                ))}
                <span aria-hidden className="ix-tick right-3 top-3 z-10 text-signal" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
