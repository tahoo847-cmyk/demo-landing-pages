"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { SectionLabel, MaskLines } from "@/components/infrastructure/ui";

const STAGES: { n: string; title: string; tag: string; lead: string; text: string; points: string[]; photo: PhotoKey }[] = [
  {
    n: "01",
    title: "Discover",
    tag: "Discovery & assessment",
    lead: "Every infrastructure initiative begins with understanding its purpose.",
    text: "The discovery stage focuses on identifying business objectives, computing workloads, technical requirements, operational considerations, and future growth ambitions.",
    points: ["Business objectives", "Computing workload requirements", "Infrastructure needs", "Expected project direction", "Future scalability considerations"],
    photo: "aerial",
  },
  {
    n: "02",
    title: "Architect",
    tag: "Infrastructure planning",
    lead: "Translate business requirements into a coordinated infrastructure direction.",
    text: "This stage considers computing architecture, capacity planning, energy requirements, thermal management, networking, and the physical environment required to support advanced workloads.",
    points: ["Computing architecture", "Infrastructure capacity planning", "Power and cooling requirements", "Network architecture", "Physical infrastructure requirements"],
    photo: "floor",
  },
  {
    n: "03",
    title: "Engineer",
    tag: "Solution design",
    lead: "Develop a coordinated technical direction that brings the essential infrastructure systems together.",
    text: "The proposed solution design stage considers the relationship between GPU computing, high-performance workloads, energy systems, thermal management, and connectivity.",
    points: ["GPU computing infrastructure", "High-performance computing", "AI and machine learning workloads", "Integrated infrastructure systems", "Technical compatibility considerations"],
    photo: "chip",
  },
  {
    n: "04",
    title: "Integrate",
    tag: "Deployment planning",
    lead: "Establish a considered implementation strategy that aligns infrastructure components, technical dependencies, and project requirements.",
    text: "The proposed integration stage focuses on planning how computing, power, cooling, and networking systems can work together within a coordinated infrastructure environment.",
    points: ["Implementation planning", "System coordination", "Infrastructure integration", "Technical dependencies", "Deployment requirements"],
    photo: "cable",
  },
  {
    n: "05",
    title: "Evolve",
    tag: "Validation & optimization",
    lead: "Infrastructure planning should extend beyond immediate requirements.",
    text: "This stage considers system validation requirements, operational readiness, adaptability, and opportunities for future infrastructure expansion as computing workloads evolve.",
    points: ["Validation requirements", "Operational considerations", "Infrastructure adaptability", "Future capacity planning", "Long-term scalability"],
    photo: "hall",
  },
];

function Img({ photo, w = 1600, h = 1100, cls = "" }: { photo: PhotoKey; w?: number; h?: number; cls?: string }) {
  return <img src={photoSrc(photo, w, h)} alt={PHOTOS[photo].alt} loading="lazy" className={`oa-photo h-full w-full object-cover ${cls}`} />;
}

export default function EngineeringJourney() {
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const section = root.current!;
      if (prefersReducedMotion()) {
        section.dataset.static = "1";
        return;
      }
      gsap.fromTo(".ej-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ej-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".ej-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: ".ej-intro", start: "top 80%", end: "top 45%", scrub: 0.6 } });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        section.dataset.mode = "pin";
        const texts = gsap.utils.toArray<HTMLElement>(".ej-text", section);
        gsap.set(texts, { autoAlpha: 0, y: 28 });
        gsap.set(texts[0], { autoAlpha: 1, y: 0 });
        gsap.set([".ej-l1", ".ej-l2", ".ej-l3", ".ej-l4"], { autoAlpha: 0 });
        gsap.set(".ej-grid > span", { scale: 0 });
        gsap.set(".ej-fill", { scaleX: 0 });

        // Stage 01 arrives through a split mask as the section reaches the pin.
        gsap.fromTo(".ej-l0", { clipPath: "inset(50% 0% 50% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", scrollTrigger: { trigger: ".ej-pin", start: "top 75%", end: "top top", scrub: 0.6 } });
        gsap.fromTo(".ej-l0 img", { scale: 1.3 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ej-pin", start: "top 75%", end: "top top", scrub: 0.6 } });

        const tl = gsap.timeline({ defaults: { ease: "power3.inOut", duration: 0.7 } });
        tl.addLabel("s0", 0).to({}, { duration: 0.35 });
        const swapText = (k: number, at: number) => {
          tl.to(texts[k - 1], { autoAlpha: 0, y: -24, duration: 0.35 }, at);
          tl.fromTo(texts[k], { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.45, immediateRender: false }, at + 0.3);
          tl.to(".ej-num", { yPercent: -20 * k, duration: 0.6 }, at);
        };
        // 02 Architect — a construction grid draws, then a diamond aperture opens.
        let at = 0.35;
        tl.to(".ej-grid > span", { scale: 1, duration: 0.45, stagger: 0.03, ease: "power2.out" }, at);
        tl.set(".ej-l1", { autoAlpha: 1 }, at + 0.2);
        tl.fromTo(".ej-l1", { clipPath: "polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)" }, { clipPath: "polygon(50% -50%, 150% 50%, 50% 150%, -50% 50%)", immediateRender: false }, at + 0.25);
        tl.fromTo(".ej-l1 img", { scale: 1.25 }, { scale: 1.04, immediateRender: false }, at + 0.25);
        tl.to(".ej-grid > span", { opacity: 0.35, duration: 0.3 }, at + 0.7);
        swapText(1, at);
        tl.addLabel("s1", at + 0.95).to({}, { duration: 0.35 });
        // 03 Engineer — a horizontal cinematic pass.
        at = 1.65;
        tl.set(".ej-l2", { autoAlpha: 1 }, at);
        tl.fromTo(".ej-l2", { xPercent: 100 }, { xPercent: 0, immediateRender: false }, at);
        tl.fromTo(".ej-l2 img", { xPercent: -45, scale: 1.15 }, { xPercent: 0, scale: 1.03, immediateRender: false }, at);
        tl.to(".ej-grid > span", { opacity: 0, duration: 0.3 }, at);
        swapText(2, at);
        tl.addLabel("s2", at + 0.75).to({}, { duration: 0.35 });
        // 04 Integrate — separate panels merge into one composition.
        at = 2.75;
        tl.set(".ej-l3", { autoAlpha: 1 }, at);
        tl.fromTo(".ej-l3 .ej-panel", { yPercent: (i: number) => [60, -50, 40][i], clipPath: "inset(10% 0% 10% 0%)" }, { yPercent: 0, clipPath: "inset(0% 0% 0% 0%)", stagger: 0.08, immediateRender: false }, at);
        tl.fromTo(".ej-l3 .ej-panels", { gap: 18 }, { gap: 0, duration: 0.45, immediateRender: false }, at + 0.5);
        swapText(3, at);
        tl.addLabel("s3", at + 0.95).to({}, { duration: 0.35 });
        // 05 Evolve — the frame widens into a cinematic composition.
        at = 4.05;
        tl.set(".ej-l4", { autoAlpha: 1 }, at);
        tl.fromTo(".ej-l4", { clipPath: "inset(26% 34% 26% 34%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, immediateRender: false }, at);
        tl.fromTo(".ej-l4 img", { scale: 1.4 }, { scale: 1.02, duration: 1, immediateRender: false }, at);
        swapText(4, at);
        tl.addLabel("s4", at + 0.9).to({}, { duration: 0.4 });
        // Progress bar follows the whole sequence.
        tl.fromTo(".ej-fill", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: tl.duration(), immediateRender: false }, 0);

        const labels = [0, 1, 2, 3, 4].map((k) => tl.labels[`s${k}`]);
        st.current = ScrollTrigger.create({
          trigger: ".ej-pin",
          start: "top top",
          end: "+=260%",
          pin: true,
          scrub: 0.8,
          animation: tl,
          onUpdate: (self) => {
            const t = self.progress * tl.duration();
            let k = 0;
            labels.forEach((l, i) => t >= l - 0.45 && (k = i));
            setActive((prev) => (prev === k ? prev : k));
          },
        });
        return () => {
          st.current = null;
          delete section.dataset.mode;
        };
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".ej-m-img").forEach((el, i) =>
          gsap.fromTo(
            el,
            { clipPath: i % 2 ? "inset(0% 50% 0% 50%)" : "inset(50% 0% 50% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", end: "top 55%", scrub: 0.6 } }
          )
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  const go = (k: number) => {
    const s = st.current;
    if (!s) return;
    scrollToTarget(Math.ceil(s.labelToScroll(`s${k}`)) + 2);
  };

  return (
    <section id="journey" ref={root} aria-labelledby="ej-title" className="relative bg-paper-2">
      <div className="ej-intro mx-auto max-w-[1680px] px-5 pb-[8vh] pt-[14vh] md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>02 / The engineering journey</SectionLabel>
          <p className="label hidden text-mute sm:block">Proposed methodology · Five stages</p>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="ej-title" className="ej-title text-[clamp(2.6rem,6vw,7rem)] font-medium leading-[0.92] tracking-[-0.056em] lg:col-span-7">
            <MaskLines lines={["A considered", "path forward."]} cls="ej-line" />
          </h2>
          <p className="ej-fade max-w-[46ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75 lg:col-span-4 lg:col-start-9 lg:pb-3">
            Our proposed approach brings infrastructure planning into a structured engineering journey, connecting business
            ambitions with technical requirements and future possibilities.
          </p>
        </div>
      </div>

      {/* Desktop: pinned five-stage sequence */}
      <div className="ej-pin relative hidden h-[100svh] min-h-[700px] overflow-hidden lg:block">
        <div className="mx-auto grid h-full max-w-[1680px] grid-cols-12 grid-rows-[1fr_auto] gap-x-8 px-10 pb-[96px] pt-[104px]">
          {/* Copy */}
          <div className="relative col-span-5 flex flex-col">
            <div className="flex items-start gap-6">
              <span className="relative block h-[clamp(5rem,9vw,9.5rem)] overflow-hidden font-medium leading-none tracking-[-0.06em] text-signal" aria-hidden>
                <span className="ej-num block">
                  {STAGES.map((s) => (
                    <span key={s.n} className="block h-[clamp(5rem,9vw,9.5rem)] text-[clamp(5rem,9vw,9.5rem)] leading-none">
                      {s.n}
                    </span>
                  ))}
                </span>
              </span>
              <span className="label mt-3 text-[10px] text-mute">/ 05</span>
            </div>
            <div className="relative mt-6 flex-1">
              {STAGES.map((s) => (
                <article key={s.n} className="ej-text absolute inset-0">
                  <p className="label text-[10px] text-signal">{s.tag}</p>
                  <h3 className="mt-3 text-[clamp(2.8rem,4.6vw,5.4rem)] font-medium leading-[0.92] tracking-[-0.055em]">{s.title}</h3>
                  <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.25vw,19px)] font-medium leading-[1.35] tracking-[-0.01em]">{s.lead}</p>
                  <p className="mt-3 max-w-[48ch] text-[14.5px] leading-[1.55] text-ink/70">{s.text}</p>
                  <ul className="mt-5 grid grid-cols-2 gap-x-6 border-t border-line">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-baseline gap-2 border-b border-line py-2 text-[12.5px] text-ink/80">
                        <span aria-hidden className="h-[5px] w-[5px] shrink-0 bg-signal" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* Image stage */}
          <div className="relative col-span-7 overflow-hidden bg-ink">
            <div className="ej-l0 absolute inset-0 overflow-hidden">
              <Img photo={STAGES[0].photo} />
            </div>
            <div className="ej-grid pointer-events-none absolute inset-0 z-[1] grid grid-cols-6 grid-rows-4" aria-hidden>
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} className="border-b border-r border-white/40" />
              ))}
            </div>
            <div className="ej-l1 absolute inset-0 z-[2] overflow-hidden">
              <Img photo={STAGES[1].photo} />
            </div>
            <div className="ej-l2 absolute inset-0 z-[3] overflow-hidden">
              <Img photo={STAGES[2].photo} />
            </div>
            <div className="ej-l3 absolute inset-0 z-[4] overflow-hidden bg-ink">
              <div className="ej-panels grid h-full grid-cols-3">
                {[0, 1, 2].map((k) => (
                  <div key={k} className="ej-panel oa-strip">
                    <img src={photoSrc(STAGES[3].photo, 1600, 1100)} alt={k === 0 ? PHOTOS[STAGES[3].photo].alt : ""} aria-hidden={k !== 0} loading="lazy" className="oa-photo" style={{ width: "300%", left: `-${k * 100}%` }} />
                  </div>
                ))}
              </div>
            </div>
            <div className="ej-l4 absolute inset-0 z-[5] overflow-hidden">
              <Img photo={STAGES[4].photo} w={2000} h={1200} />
            </div>
            <span aria-hidden className="ix-tick left-3 top-3 z-10 text-signal" />
            <span aria-hidden className="ix-tick bottom-3 right-3 z-10 text-signal" />
            <p className="label absolute bottom-4 left-4 z-10 bg-ink/60 px-2 py-1 text-[9.5px] text-white/85">
              Stage {STAGES[active].n} — {STAGES[active].tag} · Illustrative
            </p>
          </div>

          {/* Stage controls */}
          <nav aria-label="Engineering journey stages" className="col-span-12 mt-6">
            <div className="relative h-[2px] bg-ink/10">
              <span className="ej-fill absolute inset-0 origin-left bg-signal" />
            </div>
            <ol className="mt-3 grid grid-cols-5 gap-4">
              {STAGES.map((s, i) => (
                <li key={s.n}>
                  <button type="button" onClick={() => go(i)} aria-current={active === i ? "step" : undefined} className="oa-stage-btn group flex w-full items-baseline gap-3 text-left">
                    <span className="font-mono text-[11px] text-signal">{s.n}</span>
                    <span className="oa-stage-name roll text-[clamp(15px,1.2vw,18px)] font-medium tracking-[-0.02em]">
                      <span>{s.title}</span>
                      <span aria-hidden>{s.title}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>

      {/* Tablet / mobile: vertical stage presentation */}
      <ol className="ej-list mx-auto grid max-w-[1680px] gap-16 px-5 pb-[12vh] md:px-10 lg:hidden">
        {STAGES.map((s) => (
          <li key={s.n} className="border-t border-line pt-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[3.6rem] font-medium leading-none tracking-[-0.06em] text-signal">{s.n}</span>
              <span className="label text-[10px] text-mute">{s.tag}</span>
            </div>
            <h3 className="mt-4 text-[clamp(2.4rem,9vw,3.6rem)] font-medium leading-[0.95] tracking-[-0.05em]">{s.title}</h3>
            <div className="ej-m-img relative mt-6 aspect-[16/11] overflow-hidden bg-ink">
              <Img photo={s.photo} w={1000} h={690} />
            </div>
            <p className="mt-6 text-[17px] font-medium leading-[1.35]">{s.lead}</p>
            <p className="mt-3 text-[15px] leading-[1.55] text-ink/70">{s.text}</p>
            <ul className="mt-5 border-t border-line">
              {s.points.map((p) => (
                <li key={p} className="flex items-baseline gap-2 border-b border-line py-2.5 text-[14px] text-ink/80">
                  <span aria-hidden className="h-[5px] w-[5px] shrink-0 bg-signal" />
                  {p}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
