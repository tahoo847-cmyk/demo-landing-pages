"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/anim";
import { scrollToTarget } from "@/components/SmoothScroll";

/**
 * Page runtime for every inner page (server-rendered content, one client runtime).
 * - Hands off from the homepage loader when the visit starts here.
 * - Plays the hero intro, then wires declarative scroll reveals:
 *   data-zr="up" | "stagger" | "clip" | "lines" | "rule" | "draw" | "par"
 * - Refreshes ScrollTrigger once fonts and images settle; cleans up on leave.
 */
export default function InnerMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>(".zi-root") ?? document.querySelector<HTMLElement>(".zi-root");
    if (!root) return;
    const html = document.documentElement;

    if (html.dataset.ready !== "1") {
      html.classList.remove("loader-on");
      html.style.overflow = "";
      html.dataset.ready = "1";
      window.__lenis?.start();
      window.dispatchEvent(new CustomEvent("zeng:ready", { detail: { fromLoader: false } }));
    }

    const reduced = prefersReducedMotion();
    const cleanups: (() => void)[] = [];
    const ctx = gsap.context(() => {
      if (reduced) {
        root.classList.add("zi-live");
        gsap.set(".zi-hero-line, .zi-hero-fade", { opacity: 1, y: 0, yPercent: 0 });
        gsap.set(".zi-hero-media", { clipPath: "inset(0% 0% 0% 0% round 0px)" });
        return;
      }

      /* ---------- Hero intro ---------- */
      const stop = whenReady(() => {
        // The CSS failsafe stays armed until the intro has actually finished.
        gsap
          .timeline({ defaults: { ease: "expo.out" }, onComplete: () => root.classList.add("zi-live") })
          .fromTo(".zi-hero-line", { y: 0, yPercent: 112 }, { y: 0, yPercent: 0, duration: 1.3, stagger: 0.09 }, 0.1)
          .fromTo(".zi-hero-fade", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07 }, 0.35)
          .fromTo(".zi-hero-media", { clipPath: "inset(12% 8% 12% 8% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "expo.inOut" }, 0.2);
      });
      cleanups.push(stop);

      /* ---------- Declarative scroll reveals ---------- */
      const st = (el: Element, start = "top 88%", end = "top 60%") => ({ trigger: el, start, end, scrub: 0.6 });

      gsap.utils.toArray<HTMLElement>('[data-zr="up"]', root).forEach((el) =>
        gsap.fromTo(el, { opacity: 0, y: 28 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: st(el, "top 92%", "top 70%") })
      );
      gsap.utils.toArray<HTMLElement>('[data-zr="stagger"]', root).forEach((el) =>
        gsap.fromTo(el.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.08, ease: "none", scrollTrigger: st(el, "top 90%", "top 62%") })
      );
      gsap.utils.toArray<HTMLElement>('[data-zr="lines"]', root).forEach((el) =>
        gsap.fromTo(el.querySelectorAll(".zi-line"), { yPercent: 112 }, { yPercent: 0, stagger: 0.1, ease: "power3.out", scrollTrigger: st(el, "top 90%", "top 58%") })
      );
      gsap.utils.toArray<HTMLElement>('[data-zr="clip"]', root).forEach((el) =>
        gsap.fromTo(el, { clipPath: "inset(16% 10% 16% 10% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.out", scrollTrigger: st(el, "top 95%", "top 45%") })
      );
      gsap.utils.toArray<HTMLElement>('[data-zr="rule"]', root).forEach((el) =>
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", ease: "none", scrollTrigger: st(el, "top 92%", "top 65%") })
      );
      gsap.utils.toArray<HTMLElement>('[data-zr="draw"]', root).forEach((el) => {
        const paths = el.querySelectorAll<SVGGeometryElement>("[data-draw]");
        paths.forEach((p) => {
          const len = p.getTotalLength?.() || 400;
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        gsap.to(paths, { strokeDashoffset: 0, stagger: 0.05, ease: "none", scrollTrigger: st(el, "top 85%", "top 40%") });
      });
      gsap.utils.toArray<HTMLElement>('[data-zr="par"]', root).forEach((el) => {
        const inner = el.querySelector(".zi-par");
        if (inner)
          gsap.fromTo(inner, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }, root);

    /* ---------- Settle: hash jumps and late layout ---------- */
    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    const timers = [window.setTimeout(refresh, 150)];
    const hash = window.location.hash;
    if (hash && /^#[\w-]+$/.test(hash))
      timers.push(window.setTimeout(() => alive && document.querySelector(hash) && scrollToTarget(hash), 300));
    document.fonts?.ready.then(refresh);
    const pending = Array.from(root.querySelectorAll<HTMLImageElement>("img")).filter((i) => !i.complete);
    let t: number | undefined;
    const onLoad = () => {
      window.clearTimeout(t);
      t = window.setTimeout(refresh, 150);
    };
    pending.forEach((img) => img.addEventListener("load", onLoad, { once: true }));

    return () => {
      alive = false;
      timers.forEach((x) => window.clearTimeout(x));
      window.clearTimeout(t);
      pending.forEach((img) => img.removeEventListener("load", onLoad));
      cleanups.forEach((c) => c());
      ctx.revert();
    };
  }, []);

  return <span ref={marker} hidden />;
}
