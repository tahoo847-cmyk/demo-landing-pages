"use client";

import { gsap } from "@/lib/gsap";

/** Shared section-head reveal: label row fades up, headline words brighten with scroll. */
export function revealHead(root: HTMLElement) {
  const title = root.querySelector(".sh-title");
  const row = root.querySelector(".sh-row");
  if (title)
    gsap.fromTo(
      root.querySelectorAll(".sh-word"),
      { opacity: 0.12, yPercent: 30 },
      {
        opacity: 1,
        yPercent: 0,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: title, start: "top 88%", end: "bottom 58%", scrub: 0.6 },
      }
    );
  if (row)
    gsap.fromTo(
      root.querySelectorAll(".sh-fade"),
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: { trigger: row, start: "top 92%", end: "top 60%", scrub: 0.6 },
      }
    );
}

/** Runs `cb` once the loader has handed off to the page (immediately if it already has). */
export function whenReady(cb: (fromLoader: boolean) => void) {
  const html = document.documentElement;
  if (html.dataset.ready === "1") {
    cb(false);
    return () => {};
  }
  const on = (e: Event) => cb(Boolean((e as CustomEvent).detail?.fromLoader));
  window.addEventListener("zeng:ready", on, { once: true });
  return () => window.removeEventListener("zeng:ready", on);
}
