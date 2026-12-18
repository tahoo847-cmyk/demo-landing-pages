"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import ZengMark from "@/components/ZengMark";
import { TONES, shapeStyle, type ShapeKey, type Tone } from "@/components/hero/tiles";

/* A compact version of the hero grid; the orange orb is the piece that carries over. */
type Cell = { shape: ShapeKey; tone: Tone } | "orb" | null;
const GRID: Cell[][] = [
  [{ shape: "sq", tone: "pale" }, null, { shape: "triTR", tone: "signal" }, { shape: "sq", tone: "graphite" }, { shape: "arch", tone: "steel" }, null, { shape: "sq", tone: "slate" }],
  [{ shape: "circle", tone: "steel" }, { shape: "sq", tone: "graphite" }, { shape: "qbr", tone: "pale" }, "orb", { shape: "sq", tone: "pale" }, { shape: "diamond", tone: "signal" }, { shape: "archB", tone: "graphite" }],
  [null, { shape: "sq", tone: "slate" }, { shape: "arch", tone: "pale" }, { shape: "sq", tone: "soft" }, null, { shape: "triBL", tone: "steel" }, { shape: "sq", tone: "pale" }],
];

const ASSET_TIMEOUT = 4500; // never wait on assets longer than this

function imagesReady(): Promise<void> {
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".tile-grid img")).filter(
    (img) => img.offsetParent !== null
  );
  return Promise.all(
    imgs.map((img) =>
      img.complete
        ? Promise.resolve()
        : new Promise<void>((res) => {
            img.addEventListener("load", () => res(), { once: true });
            img.addEventListener("error", () => res(), { once: true });
          })
    )
  ).then(() => undefined);
}

export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = ref.current;
    if (!el || !html.classList.contains("loader-on")) return;

    let finished = false;
    let cancelled = false; // effect cleaned up (e.g. React dev double-mount)
    const lockScroll = () => {
      html.style.overflow = "hidden";
      window.__lenis?.stop();
    };
    lockScroll();
    const relock = window.setTimeout(lockScroll, 50); // Lenis may mount just after us

    const release = (fromLoader: boolean) => {
      if (finished) return;
      finished = true;
      html.style.overflow = "";
      window.__lenis?.start();
      html.dataset.ready = "1";
      try {
        sessionStorage.setItem("zeng-loaded", "1");
      } catch {}
      window.dispatchEvent(new CustomEvent("zeng:ready", { detail: { fromLoader } }));
    };

    /* ---------- Progress: the counter shows the lower of animation and real work ---------- */
    // Separate objects so tweening one never overwrites the other.
    const anim = { v: 0 };
    const work = { v: 0 };
    const counter = el.querySelector<HTMLElement>(".ld-count")!;
    const bar = el.querySelector<HTMLElement>(".ld-bar")!;
    const render = () => {
      const v = Math.min(anim.v, work.v);
      counter.textContent = String(Math.round(v)).padStart(3, "0");
      bar.style.transform = `scaleX(${v / 100})`;
    };
    gsap.ticker.add(render);

    const tasks = [
      document.fonts ? document.fonts.ready : Promise.resolve(),
      imagesReady(),
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((res) => window.addEventListener("load", () => res(), { once: true })),
    ];
    let doneTasks = 0;
    tasks.forEach((t) =>
      Promise.resolve(t).then(() => {
        doneTasks++;
        gsap.to(work, { v: (doneTasks / tasks.length) * 100, duration: 0.4, ease: "power1.out", overwrite: true });
      })
    );
    const allWork = Promise.race([
      Promise.all(tasks),
      new Promise((res) => window.setTimeout(res, ASSET_TIMEOUT)),
    ]).then(() => gsap.to(work, { v: 100, duration: 0.3, overwrite: true }));

    /* ---------- Intro: wordmark masked reveal, tiles slide into their cells ---------- */
    const tiles = gsap.utils.toArray<HTMLElement>(".ld-tile", el);
    const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
    intro
      .fromTo(".ld-letter", { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.05 }, 0.1)
      .fromTo(
        tiles,
        {
          opacity: 0,
          x: () => gsap.utils.random(-2, 2, 1) * 48,
          y: () => gsap.utils.random(-1, 1, 1) * 48,
          scale: 0.6,
        },
        { opacity: 1, x: 0, y: 0, scale: 1, duration: 1, stagger: { each: 0.035, from: "center", grid: [3, 7] }, ease: "power3.out" },
        0.15
      )
      .fromTo(".ld-orb", { scale: 0 }, { scale: 1, duration: 0.9, ease: "back.out(1.8)" }, 0.45)
      .fromTo(".ld-meta", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.4)
      .to(anim, { v: 100, duration: 1.5, ease: "power2.inOut" }, 0.2);

    /* ---------- Exit: orb flies to the hero cell, the rest clears away ---------- */
    const exit = () => {
      if (finished || cancelled) return;
      const orb = el.querySelector<HTMLElement>(".ld-orb")!;
      const spot = Array.from(document.querySelectorAll<HTMLElement>(".hero-spot")).find((s) => s.offsetParent !== null);
      const tl = gsap.timeline({ defaults: { ease: "power3.inOut" } });
      tl.to([".ld-meta", ".ld-letter"], { opacity: 0, yPercent: -40, duration: 0.6, stagger: 0.02 }, 0).to(
        tiles,
        { scale: 0, opacity: 0, duration: 0.6, stagger: { each: 0.02, from: "center", grid: [3, 7] } },
        0
      );
      if (spot) {
        const a = orb.getBoundingClientRect();
        const b = spot.getBoundingClientRect();
        tl.to(
          orb,
          {
            x: `+=${b.left + b.width / 2 - (a.left + a.width / 2)}`,
            y: `+=${b.top + b.height / 2 - (a.top + a.height / 2)}`,
            scale: (b.height - 6) / a.height,
            duration: 1,
          },
          0.15
        );
      }
      // The real orb is now under ours; hand off and dissolve the screen.
      tl.add(() => release(true), 1.05).to(el, { opacity: 0, duration: 0.55, ease: "power1.out" }, 1.05).set(el, { display: "none" });
    };

    let ready = false;
    let introDone = false;
    const maybeExit = () => ready && introDone && exit();
    allWork.then(() => {
      ready = true;
      window.setTimeout(maybeExit, 350);
    });
    intro.eventCallback("onComplete", () => {
      introDone = true;
      maybeExit();
    });

    // Hard fallback: the loader can never block the site.
    const failsafe = window.setTimeout(() => {
      if (!finished) {
        gsap.set(el, { display: "none" });
        release(false);
      }
    }, 8000);

    return () => {
      cancelled = true;
      window.clearTimeout(relock);
      window.clearTimeout(failsafe);
      gsap.ticker.remove(render);
      intro.kill();
    };
  }, []);

  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label="Loading ZenG USA"
      aria-valuemin={0}
      aria-valuemax={100}
      className="loader fixed inset-0 z-[100] flex-col items-center justify-center bg-paper text-ink"
    >
      <div className="fine-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />

      <div className="relative grid grid-cols-7 gap-0 [--c:clamp(34px,4.4vw,52px)]">
        {GRID.flatMap((row, r) =>
          row.map((cell, c) => (
            <div key={`${r}-${c}`} className="relative h-[var(--c)] w-[var(--c)]">
              {cell === "orb" ? (
                <div className="ld-orb absolute inset-[3px] grid place-items-center rounded-full bg-white shadow-[0_0_0_2px_#ff5a1f,0_14px_40px_-12px_rgba(255,90,31,0.6)] p-[22%]">
                  <ZengMark className="h-full w-full" />
                </div>
              ) : cell ? (
                <div
                  className="ld-tile absolute inset-[3px]"
                  style={{ background: TONES[cell.tone], ...shapeStyle(cell.shape) }}
                />
              ) : null}
            </div>
          ))
        )}
      </div>

      <p className="relative mt-10 flex items-baseline gap-3 overflow-hidden pb-1 leading-none" aria-hidden>
        {"ZENG".split("").map((ch, i) => (
          <span key={i} className="ld-letter inline-block text-[clamp(2.6rem,6vw,4.6rem)] font-semibold tracking-[-0.03em]">
            {ch}
          </span>
        ))}
        <span className="ld-letter inline-block font-mono text-[clamp(0.8rem,1.2vw,1rem)] tracking-[0.3em] text-mute">USA</span>
      </p>

      <div className="ld-meta absolute inset-x-5 bottom-8 flex items-center gap-4 md:inset-x-10">
        <span className="label text-[10.5px] text-mute">Infrastructure for intelligence</span>
        <span className="relative h-px flex-1 bg-line">
          <span className="ld-bar absolute inset-0 origin-left scale-x-0 bg-ink" />
        </span>
        <span className="ld-count font-mono text-[12px] tabular-nums">000</span>
      </div>
    </div>
  );
}
