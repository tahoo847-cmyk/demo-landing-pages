"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";

/**
 * Page-level lifecycle for /infrastructure (mirrors the About page runtime).
 * - Hands off from the homepage loader when this is the first page of a visit.
 * - Starts at the top, or at the requested section once pinned layouts are measured.
 * - Refreshes ScrollTrigger after fonts and images settle.
 */
export default function InfraRuntime() {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.ready !== "1") {
      html.classList.remove("loader-on");
      html.style.overflow = "";
      html.dataset.ready = "1";
      window.__lenis?.start();
      window.dispatchEvent(new CustomEvent("zeng:ready", { detail: { fromLoader: false } }));
    }

    const hash = window.location.hash;

    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    const timers = [window.setTimeout(refresh, 120)];
    if (hash && /^#[\w-]+$/.test(hash)) {
      // Pinned sections add scroll distance, so jump only once ScrollTrigger has measured them.
      timers.push(
        window.setTimeout(() => {
          if (!alive || !document.querySelector(hash)) return;
          ScrollTrigger.refresh();
          if (window.__lenis) window.__lenis.scrollTo(hash, { immediate: true, force: true });
          else scrollToTarget(hash);
        }, 260)
      );
    }
    document.fonts?.ready.then(refresh);
    const pending = Array.from(document.querySelectorAll<HTMLImageElement>(".ix-root img")).filter((i) => !i.complete);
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
    };
  }, []);

  return null;
}
