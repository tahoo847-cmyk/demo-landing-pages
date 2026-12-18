"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { scrollToTarget } from "@/components/SmoothScroll";
import { ArrowUpRight } from "@/components/Nav";
import Magnetic from "@/components/ui/Magnetic";
import ContactForm from "./ContactForm";

const LINE_1 = ["The", "Future", "Starts"];
const LINE_2 = ["With", "Infrastructure."];

function focusField(name: string) {
  scrollToTarget("#inquiry");
  window.setTimeout(() => document.querySelector<HTMLElement>(`#inquiry [name="${name}"]`)?.focus({ preventScroll: true }), 900);
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Background: the ink plate grows from an inset card to full bleed as the section arrives.
      gsap.fromTo(
        ".contact-bg",
        { clipPath: "inset(7% 3% 0% 3% round 44px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".ct-word",
        { yPercent: 110 },
        {
          yPercent: 0,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: ".ct-title", start: "top 90%", end: "top 45%", scrub: 0.7 },
        }
      );
      gsap.fromTo(
        ".ct-fade",
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".ct-body", start: "top 90%", end: "top 55%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".ct-photo",
        { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0 0)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 999px 999px 0 0)",
          ease: "power2.out",
          scrollTrigger: { trigger: ".ct-photo", start: "top 95%", end: "top 50%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ".ct-photo img",
        { yPercent: -8, scale: 1.2 },
        { yPercent: 8, scale: 1.05, ease: "none", scrollTrigger: { trigger: ".ct-photo", start: "top bottom", end: "bottom top", scrub: true } }
      );
    },
    { scope: root }
  );

  return (
    <section id="contact" ref={root} aria-labelledby="contact-title" className="relative isolate pt-[14vh] text-paper">
      <div aria-hidden className="contact-bg absolute inset-0 -z-10 bg-ink" />

      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="flex items-center justify-between border-t border-white/15 pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] bg-signal" /> Let&apos;s build what&apos;s next
          </p>
          <p className="label text-white/50">06 / Contact</p>
        </div>

        <h2
          id="contact-title"
          className="ct-title mt-10 text-[clamp(2.9rem,8.4vw,10rem)] font-medium leading-[0.92] tracking-[-0.055em] md:mt-14"
        >
          <span className="block">
            {LINE_1.map((w) => (
              <Word key={w} w={w} />
            ))}
          </span>
          <span className="block text-white/45 md:pl-[12%]">
            {LINE_2.map((w) => (
              <Word key={w} w={w} className={w === "Infrastructure." ? "text-signal" : ""} />
            ))}
          </span>
        </h2>

        <div className="ct-body mt-12 grid gap-12 pb-[10vh] md:mt-16 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <p className="ct-fade max-w-[40ch] text-[clamp(16px,1.3vw,19px)] leading-[1.5] text-white/75">
              Connect with Zeng USA to discuss your AI infrastructure requirements, development opportunities and
              potential strategic partnerships.
            </p>
            <div className="ct-fade mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={() => focusField("name")}
                  className="group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-signal pl-6 pr-2 text-[15px] font-medium text-ink"
                >
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-paper transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
                  <span className="relative">Discuss Your Project</span>
                  <span className="relative grid h-10 w-10 place-items-center rounded-full bg-ink text-paper">
                    <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                  </span>
                </button>
              </Magnetic>
              <Magnetic>
                <button
                  type="button"
                  onClick={() => focusField("email")}
                  className="inline-flex h-14 items-center rounded-full border border-white/25 px-6 text-[15px] font-medium transition-colors duration-500 hover:border-paper hover:bg-paper hover:text-ink"
                >
                  Get in Touch
                </button>
              </Magnetic>
            </div>

            <figure className="ct-fade mt-12 hidden max-w-[440px] lg:block">
              <div className="ct-photo aspect-[4/5] overflow-hidden rounded-t-full bg-ink-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoSrc("cable", 900, 1125)} alt={PHOTOS.cable.alt} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <figcaption className="label mt-3 text-[10px] text-white/40">Conceptual photography — not a Zeng USA facility</figcaption>
            </figure>
          </div>

          <div className="ct-fade lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({ w, className = "" }: { w: string; className?: string }) {
  return (
    <>
      <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-bottom">
        <span className={`ct-word inline-block ${className}`}>{w}</span>
      </span>{" "}
    </>
  );
}
