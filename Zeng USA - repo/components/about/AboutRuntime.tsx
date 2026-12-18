"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";

/**
 * Page-level lifecycle for /about.
 * - The homepage loader only lives on "/". When /about is the first page of a
 *   visit, the pre-paint script has armed the loader (html.loader-on) and is
 *   waiting for "zeng:ready" — hand off immediately so nothing stays hidden.
 *   (The loader-seen flag is left alone, so the homepage keeps its intro.)
 * - Start at the top on entry and refresh ScrollTrigger once fonts and
 *   images have settled, so pinned sections measure the final layout.
 */
export default function AboutRuntime() {
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.ready !== "1") {
      html.classList.remove("loader-on");
      html.style.overflow = "";
      html.dataset.ready = "1";
      window.__lenis?.start();
      window.dispatchEvent(new CustomEvent("zeng:ready", { detail: { fromLoader: false } }));
    }


    let alive = true;
    const refresh = () => alive && ScrollTrigger.refresh();
    const timers = [window.setTimeout(refresh, 120)];
    document.fonts?.ready.then(refresh);
    const pending = Array.from(document.querySelectorAll<HTMLImageElement>(".ab-root img")).filter((i) => !i.complete);
    const onLoad = () => {
      window.clearTimeout(timers[1]);
      timers[1] = window.setTimeout(refresh, 150);
    };
    pending.forEach((img) => img.addEventListener("load", onLoad, { once: true }));

    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      pending.forEach((img) => img.removeEventListener("load", onLoad));
    };
  }, []);

  return null;
}
