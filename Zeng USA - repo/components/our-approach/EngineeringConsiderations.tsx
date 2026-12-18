"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS, type PhotoKey } from "@/lib/photos";
import { SectionLabel, MaskLines } from "@/components/infrastructure/ui";

const ITEMS: { n: string; title: string; text: string; photo: PhotoKey; tag: string; layout: string; ratio: string; mask: string; speed: number }[] = [
  {
    n: "01",
    title: "Computing Requirements",
    text: "Infrastructure planning begins with understanding the computational requirements of artificial intelligence, GPU-accelerated workloads, high-performance computing, and advanced data processing.",
    photo: "array",
    tag: "Compute",
    layout: "lg:col-span-5",
    ratio: "aspect-[4/5]",
    mask: "inset(0% 0% 100% 0%)",
    speed: -6,
  },
  {
    n: "02",
    title: "Energy Efficiency",
    text: "Power requirements and energy resource considerations are essential to the planning of increasingly demanding computing environments.",
    photo: "substation",
    tag: "Power",
    layout: "lg:col-span-6 lg:col-start-7 lg:mt-[22vh]",
    ratio: "aspect-[16/10]",
    mask: "inset(0% 100% 0% 0%)",
    speed: 8,
  },
  {
    n: "03",
    title: "Thermal Management",
    text: "Cooling and thermal management considerations are critical when planning infrastructure intended to support high-density computing workloads.",
    photo: "cooling",
    tag: "Thermal",
    layout: "lg:col-span-7",
    ratio: "aspect-[16/9]",
    mask: "inset(50% 50% 50% 50%)",
    speed: 4,
  },
  {
    n: "04",
    title: "Connectivity & Growth",
    text: "Network architecture and future infrastructure expansion should be considered together to support evolving computing requirements.",
    photo: "fiber",
    tag: "Network",
    layout: "lg:col-span-4 lg:col-start-9 lg:mt-[16vh]",
    ratio: "aspect-[3/4]",
    mask: "inset(0% 0% 0% 100%)",
    speed: -8,
  },
];

export default function EngineeringConsiderations() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(".ec2-line", { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".ec2-title", start: "top 88%", end: "top 52%", scrub: 0.7 } });
      gsap.fromTo(".ec2-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".ec2-fade", start: "top 90%", end: "top 65%", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".ec2-item").forEach((el, i) => {
        const it = ITEMS[i];
        const frame = el.querySelector(".ec2-frame");
        gsap.fromTo(frame, { clipPath: it.mask }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: el, start: "top 90%", end: "top 45%", scrub: 0.7 } });
        gsap.fromTo(el.querySelector(".ec2-par"), { yPercent: -it.speed }, { yPercent: it.speed, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(el.querySelector(".ec2-num"), { yPercent: 105 }, { yPercent: 0, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%", end: "top 55%", scrub: 0.6 } });
        gsap.fromTo(el.querySelector(".ec2-border"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 85%", end: "top 50%", scrub: 0.6 } });
        gsap.fromTo(el.querySelectorAll(".ec2-copy > *"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: { trigger: el.querySelector(".ec2-copy"), start: "top 95%", end: "top 75%", scrub: 0.6 } });
      });
    },
    { scope: root }
  );

  return (
    <section id="considerations" ref={root} aria-labelledby="ec2-title" className="relative py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-line pt-4">
          <SectionLabel>03 / Engineering considerations</SectionLabel>
          <p className="label hidden text-mute sm:block">Compute · Power · Thermal · Network</p>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <h2 id="ec2-title" className="ec2-title text-[clamp(2.6rem,6vw,7rem)] font-medium leading-[0.92] tracking-[-0.056em] lg:col-span-7">
            <MaskLines lines={["Every system.", "Every detail."]} cls="ec2-line" />
          </h2>
          <p className="ec2-fade max-w-[46ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75 lg:col-span-4 lg:col-start-9 lg:pb-3">
            Advanced computing infrastructure requires a coordinated understanding of the systems that support it. Our planning
            philosophy considers the relationship between computing resources, energy, thermal management, and connectivity.
          </p>
        </div>

        <ul className="mt-24 grid gap-24 md:mt-32 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-28">
          {ITEMS.map((it) => (
            <li key={it.n} className={`ec2-item ${it.layout}`}>
              <div className="oa-hover group relative">
                <div className={`ec2-frame relative ${it.ratio} overflow-hidden bg-ink-2`}>
                  <div className="ec2-par absolute inset-[-10%_0]">
                    <img src={photoSrc(it.photo, 1400, 1200)} alt={PHOTOS[it.photo].alt} loading="lazy" className="oa-photo h-full w-full object-cover" />
                  </div>
                  <span className="label absolute left-4 top-4 bg-paper px-2 py-1 text-[9.5px] text-ink">{it.tag}</span>
                </div>
                <span className="absolute bottom-full right-3 block translate-y-[0.14em] overflow-hidden text-[clamp(3.2rem,5vw,6.2rem)] font-medium leading-[0.86] tracking-[-0.06em] text-signal" aria-hidden>
                  <span className="ec2-num block">{it.n}</span>
                </span>
              </div>
              <div className="relative mt-5 pt-5">
                <span aria-hidden className="ec2-border absolute left-0 right-0 top-0 h-px origin-left bg-ink/25" />
                <div className="ec2-copy grid gap-3 md:grid-cols-[auto_1fr] md:gap-6">
                  <p className="font-mono text-[12px] text-signal">{it.n}</p>
                  <div>
                    <h3 className="text-[clamp(1.5rem,2vw,2.2rem)] font-medium leading-[1.04] tracking-[-0.035em]">{it.title}</h3>
                    <p className="mt-3 max-w-[50ch] text-[15px] leading-[1.55] text-ink/70">{it.text}</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="label mt-14 text-[10px] text-mute">Illustrative photography. Not ZenG facilities.</p>
      </div>
    </section>
  );
}
