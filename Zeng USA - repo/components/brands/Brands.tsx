"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ECO_BRANDS, type EcoBrand } from "@/lib/ecosystem-brands";
import { Instrument_Serif, Manrope } from "next/font/google";
import type { RobotRig } from "./robot-rig";

// Editorial pairing for this section: a serif display face over a clean geometric sans.
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const sans = Manrope({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });

const N = ECO_BRANDS.length;
const TRACK = [...ECO_BRANDS, ...ECO_BRANDS, ...ECO_BRANDS];

// Joint angles (radians from the model's rest pose) for the claw resting on the card row.
const NOMINAL = { s: -0.8, e: -1.5 };

export default function Brands({ className = "pb-[4vh]" }: { className?: string }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const belt = useRef<HTMLDivElement>(null);
  const rollers = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLUListElement>(null);
  const hudName = useRef<HTMLParagraphElement>(null);
  const hudIndex = useRef<HTMLSpanElement>(null);
  const hudSeg = useRef<HTMLSpanElement>(null);
  const queue = useRef<(dir: 1 | -1) => void>(() => {});

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".br-fade",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".br-head", start: "top 92%", end: "top 62%", scrub: 0.6 },
        }
      );
    },
    { scope: root }
  );

  useEffect(() => {
    const st = stage.current!;
    const tr = track.current!;
    const cards = Array.from(tr.children) as HTMLElement[];
    const reduced = prefersReducedMotion();

    let W = 0; // card pitch (width + gap)
    let cx = 0; // stage centre
    let offset = 0;
    const loop = () => N * W;
    const wrap = () => {
      if (offset > -loop()) offset -= loop();
      if (offset <= -2 * loop()) offset += loop();
    };
    // Depth: cards shrink and dim toward the stage edges, like a curved conveyor.
    const depth = () => {
      const half = st.clientWidth / 2;
      const first = Math.max(0, Math.floor(-offset / W) - 1);
      const last = Math.min(cards.length - 1, Math.ceil((st.clientWidth - offset) / W) + 1);
      for (let k = first; k <= last; k++) {
        const d = Math.min(1, Math.abs(offset + k * W + W / 2 - half) / half);
        cards[k].style.setProperty("--s", (1 - 0.16 * d * d).toFixed(3));
        cards[k].style.setProperty("--o", (1 - 0.55 * d * d).toFixed(3));
      }
    };
    const paint = () => {
      tr.style.transform = `translate3d(${offset}px,0,0)`;
      depth();
      if (ghost.current) ghost.current.style.transform = `translate3d(${-((offset * 0.35) % (ghost.current.scrollWidth / 2)) - ghost.current.scrollWidth / 2}px,0,0)`;
      if (belt.current) belt.current.style.backgroundPosition = `${offset % 30}px 0`;
      if (rollers.current) rollers.current.style.backgroundPosition = `${(offset * 0.5) % 30}px 0`;
    };
    const measure = () => {
      const a = cards[0].getBoundingClientRect();
      const b = cards[1].getBoundingClientRect();
      W = b.left - a.left;
      cx = st.clientWidth / 2;
      // Card boundaries sit on the centre line, so the arm grabs a card centred at cx ± W/2.
      offset = cx - Math.round((cx + 1.5 * loop()) / W) * W;
      wrap();
      paint();
    };
    const setActive = (x: number | null) => {
      const i = x === null ? -1 : Math.floor((x - offset) / W);
      cards.forEach((c, k) => c.toggleAttribute("data-active", k === i));
      if (i < 0) return;
      const b = ECO_BRANDS[i % N];
      if (hudName.current) hudName.current.textContent = b.name;
      if (hudSeg.current) hudSeg.current.textContent = b.segment;
      if (hudIndex.current) hudIndex.current.textContent = String((i % N) + 1).padStart(2, "0");
    };


    measure();

    // ---------- Without the robot, the buttons slide the track directly ----------
    const pending: (1 | -1)[] = [];
    let robotOn = false;
    let busy = false;
    const slideBy = (d: 1 | -1) => {
      if (busy) return;
      busy = true;
      const o = { v: offset };
      gsap.to(o, {
        v: offset - d * W,
        duration: reduced ? 0.01 : 0.7,
        ease: "power2.inOut",
        onUpdate: () => {
          offset = o.v;
          paint();
        },
        onComplete: () => {
          wrap();
          paint();
          busy = false;
        },
      });
    };
    queue.current = (d) => {
      if (robotOn) {
        if (pending.length < 3) pending.push(d);
      } else slideBy(d);
    };

    // ---------- Robot ----------
    let disposed = false;
    let raf = 0;
    let visible = false;
    let dir: 1 | -1 = 1;
    let cleanup = () => {};

    if (!reduced && canvas.current) {
      (async () => {
        let rig: RobotRig;
        try {
          const { RobotRig } = await import("./robot-rig");
          rig = new RobotRig(canvas.current!);
          await rig.load("/models/robotic-manipulator.glb");
        } catch {
          return; // no WebGL or the model failed: the plain slider keeps working
        }
        if (disposed) return rig.dispose();

        // The claw follows a target point on screen; IK turns it into joint angles every frame.
        const target = { x: 0, y: 0, tilt: 0 };
        let sol = { s: NOMINAL.s, e: NOMINAL.e };
        let grabY = 0;
        let lift = 0;
        let engaged = false;
        const grip = { offset: 0, x: 0 };
        let tl: gsap.core.Timeline | null = null;

        const layout = () => {
          measure();
          rig.resize(st.clientWidth, st.clientHeight);
          const t = tr.getBoundingClientRect();
          const s = st.getBoundingClientRect();
          const H = st.clientHeight;
          grabY = t.top - s.top + Math.min(22, t.height * 0.16);
          lift = Math.min(72, Math.max(36, H * 0.1));
          // Find the largest robot, standing on the beam left of the cards, that can reach every
          // grab, drag and lift point while the raised arm stays inside the stage.
          const cardTop = t.top - s.top;
          const margin = 14;
          const keys = [
            [cx - W / 2, grabY],
            [cx + W / 2, grabY],
            [cx - W / 2, grabY - lift],
            [cx + W / 2, grabY - lift],
          ];
          const GUESSES = [NOMINAL, { s: -1.3, e: -0.8 }, { s: -0.3, e: -1.9 }];
          // Best reachable solution for a point: hits it, and keeps the elbow as low as possible.
          const reach = (x: number, y: number) => {
            let pick: { s: number; e: number; top: number } | null = null;
            for (const g of GUESSES) {
              const q = rig.solve(x, y, g, 0, 14);
              const p = rig.tipScreen();
              if (Math.hypot(p.x - x, p.y - y) > 2.5) continue;
              const top = rig.screenTop();
              if (!pick || top > pick.top) pick = { ...q, top };
            }
            return pick;
          };
          const fits = () => {
            for (const [x, y] of keys) {
              const q = reach(x, y);
              if (!q || q.top < margin) return false;
            }
            return true;
          };
          let best = { k: 0.09, bx: cx - W * 1.2, by: cardTop - 40 };
          search: for (let k = 0.32; k > 0.06; k *= 0.9) {
            for (const f of [0.55, 0.4, 0.7, 0.25]) {
              const by = cardTop - 12 - f * (cardTop - 12 - margin) * 0.5;
              for (const g of [0.3, 0.55, 0.8, 1.1]) {
                const bx = cx - W / 2 - g * W;
                if (bx < 24) continue;
                rig.root.scale.setScalar(k);
                rig.setPose(rig.arm(NOMINAL.s, NOMINAL.e));
                rig.placeBaseAt(bx, by);
                if (bx - rig.baseHalfWidth() < 10) continue; // keep the whole base on stage
                if (fits()) {
                  best = { k, bx, by };
                  break search;
                }
              }
            }
          }
          rig.root.scale.setScalar(best.k);
          rig.setPose(rig.arm(NOMINAL.s, NOMINAL.e));
          rig.placeBaseAt(best.bx, best.by);
          Object.assign(target, { x: cx, y: grabY - lift, tilt: 0 });
          const start = reach(target.x, target.y);
          sol = start ? { s: start.s, e: start.e } : { s: NOMINAL.s, e: NOMINAL.e };
          sol = rig.solve(target.x, target.y, sol);
          if (beam.current) beam.current.style.top = `${rig.baseScreen().y}px`;
          rig.render();
        };

        const tick = () => {
          raf = requestAnimationFrame(tick);
          sol = rig.solve(target.x, target.y, sol, target.tilt);
          if (engaged) {
            // Cards follow the commanded claw path, so every stroke moves them exactly one pitch.
            offset = grip.offset + (target.x - grip.x);
            paint();
          }
          rig.render();
        };

        const stroke = () => {
          if (disposed || !visible) return;
          const d = pending.shift() ?? dir;
          dir = d;
          // Next (d = 1): grab the card right of centre and pull it left by exactly one pitch.
          const from = cx + (d * W) / 2;
          const to = cx - (d * W) / 2;
          tl = gsap
            .timeline({
              onComplete: () => {
                wrap();
                paint();
                stroke();
              },
            })
            .to(target, { x: from, y: grabY - lift, tilt: 0, duration: 0.6, ease: "power2.inOut" })
            .to(target, { y: grabY, duration: 0.42, ease: "power3.in" })
            .call(() => {
              engaged = true;
              grip.offset = offset;
              grip.x = target.x;
              setActive(from);
            })
            .to(target, { tilt: d * 0.12, duration: 0.15, ease: "power1.out" })
            .to(target, { x: to, duration: 0.95, ease: "power2.inOut" }, "<")
            .to(target, { tilt: 0, duration: 0.25, ease: "power1.inOut" }, "-=0.25")
            .call(() => {
              engaged = false;
              offset = grip.offset - d * W; // land exactly one pitch on, whatever the frame timing
              paint();
              setActive(null);
            })
            .to(target, { y: grabY - lift, duration: 0.42, ease: "power2.out" })
            .to({}, { duration: pending.length ? 0.05 : 0.75 });
        };

        const io = new IntersectionObserver(
          ([en]) => {
            visible = en.isIntersecting;
            if (visible && !raf) {
              raf = requestAnimationFrame(tick);
              if (!tl || !tl.isActive()) stroke();
            } else if (!visible && raf) {
              cancelAnimationFrame(raf);
              raf = 0;
            }
          },
          { rootMargin: "120px 0px" }
        );

        let lastW = st.clientWidth;
        const ro = new ResizeObserver(() => {
          if (st.clientWidth === lastW) return;
          lastW = st.clientWidth;
          tl?.kill();
          engaged = false;
          setActive(null);
          layout();
          if (visible) stroke();
        });

        layout();
        robotOn = true;
        st.dataset.robot = "on";
        io.observe(st);
        ro.observe(st);
        if (process.env.NODE_ENV !== "production") {
          (window as unknown as { __robot: unknown }).__robot = { rig, target, layout, stop: () => tl?.kill(), tl: () => tl };
        }

        cleanup = () => {
          io.disconnect();
          ro.disconnect();
          tl?.kill();
          cancelAnimationFrame(raf);
          rig.dispose();
        };
      })();
    } else {
      const ro = new ResizeObserver(measure);
      ro.observe(st);
      cleanup = () => ro.disconnect();
    }

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <section id="worked-with" ref={root} aria-labelledby="brands-title" className={`relative z-10 ${className}`}>
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <div className="br-head flex items-center justify-between border-t border-line pt-4">
          <p className={`br-fade flex items-center gap-2.5 text-[13px] font-medium ${sans.className}`}>
            <span className="h-[7px] w-[7px] rounded-full bg-signal" /> Across the ecosystem
          </p>
          <p className={`br-fade text-[13px] text-mute ${sans.className}`}>{N} companies · 5 segments</p>
        </div>

        <div className="mt-8 grid gap-4 md:mt-10 lg:grid-cols-12 lg:items-end">
          <h2
            id="brands-title"
            className={`br-fade text-[clamp(2.2rem,3.6vw,4rem)] leading-[1] tracking-[-0.01em] lg:col-span-7 ${serif.className}`}
          >
            Companies across the data center supply chain, <em className="text-signal">from cloud to construction.</em>
          </h2>
          <div className={`br-fade lg:col-span-4 lg:col-start-9 lg:pb-1 ${sans.className}`}>
            <p className="max-w-[42ch] text-[clamp(14px,1.05vw,16px)] leading-[1.5] text-ink/70">
              Hyperscalers, AI companies, colocation developers, contractors and staffing firms: the layers ZenG
              supplies skilled technical people across.
            </p>
            <Link href="/ecosystem" className="group mt-4 inline-flex items-center gap-2 text-[14px] font-medium">
              <span className="border-b border-ink/30 transition-colors group-hover:border-signal group-hover:text-signal">
                How the ecosystem works
              </span>
              <span aria-hidden className="text-signal">
                →
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- Robot pick line ---------- */}
      <div className="mx-auto mt-8 max-w-[1680px] px-5 md:mt-10 md:px-10">
        <div
          ref={stage}
          className={`br-stage relative h-[clamp(440px,44vw,660px)] overflow-hidden rounded-[14px] bg-ink-2 text-paper ${sans.className}`}
          role="region"
          aria-roledescription="carousel"
          aria-label="Companies across the data center ecosystem"
        >
          {/* Atmosphere: grid, warm key light behind the robot, floor falloff */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:44px_44px]" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_34%_30%,rgba(255,90,31,0.16),transparent_70%),radial-gradient(ellipse_70%_40%_at_50%_0%,rgba(255,255,255,0.07),transparent_70%)]" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[45%] bg-[linear-gradient(to_top,rgba(0,0,0,0.45),transparent)]" />

          {/* Live readout */}
          <div className="absolute left-6 top-6 z-10 md:left-9 md:top-8" aria-live="polite">
            <p className="flex items-center gap-2 text-[12px] font-medium text-white/60">
              <span className="relative flex h-[7px] w-[7px]">
                <span className="absolute inset-0 animate-ping rounded-full bg-signal/70" />
                <span className="relative h-[7px] w-[7px] rounded-full bg-signal" />
              </span>
              Live pick line
            </p>
            <p className="mt-5 hidden text-[12px] text-white/40 sm:block">Now handling</p>
            <p ref={hudName} className={`mt-1 hidden max-w-[16ch] text-[clamp(26px,2.6vw,40px)] leading-[1] sm:block ${serif.className}`}>
              {ECO_BRANDS[0].name}
            </p>
            <p className="mt-3 hidden items-center gap-2 text-[12px] text-white/50 sm:flex">
              <span ref={hudSeg} className="rounded-full bg-signal/15 px-2.5 py-1 font-medium text-signal">{ECO_BRANDS[0].segment}</span>
              <span className="tabular-nums"><span ref={hudIndex}>01</span> of {N}</span>
            </p>
          </div>

          {/* Second row drifting the other way, far behind the robot */}
          <ul
            ref={ghost}
            aria-hidden
            className="pointer-events-none absolute left-0 top-[46%] flex gap-14 opacity-[0.09] blur-[0.6px] will-change-transform"
          >
            {[...ECO_BRANDS, ...ECO_BRANDS].filter((b) => b.src).map((b, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={b.src} alt="" className="h-7 w-auto max-w-[140px] object-contain [filter:brightness(0)_invert(1)]" />
            ))}
          </ul>

          <div className="absolute right-5 top-5 z-10 flex gap-2 md:right-8 md:top-7">
            <ArrowButton label="Previous companies" onClick={() => queue.current(-1)} flip />
            <ArrowButton label="Next companies" onClick={() => queue.current(1)} />
          </div>

          {/* Gantry beam the robot stands on */}
          <div ref={beam} aria-hidden className="pointer-events-none absolute inset-x-0 top-[30%]">
            <div className="h-[12px] border-t border-white/25 bg-[linear-gradient(to_bottom,#4a525d,#22272f)] shadow-[0_10px_24px_-6px_rgba(0,0,0,0.6)]" />
            <div className="h-[4px] bg-[repeating-linear-gradient(135deg,#ff5a1f_0_7px,#14171c_7px_14px)] opacity-90" />
          </div>

          {/* Conveyor: cards ride on a belt that moves with them */}
          <ul ref={track} className="absolute bottom-[58px] left-0 z-[1] flex gap-2.5 will-change-transform md:bottom-[66px]">
            {TRACK.map((b, i) => (
              <Card key={i} b={b} n={(i % N) + 1} hidden={i < N || i >= 2 * N} />
            ))}
          </ul>
          <div aria-hidden className="absolute inset-x-0 bottom-[30px] md:bottom-[36px]">
            <div
              ref={belt}
              className="h-[28px] border-y border-white/15 bg-[#191c22] bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.09)_0_2px,transparent_2px_30px)]"
            />
            <div
              ref={rollers}
              className="mx-3 h-[14px] bg-[radial-gradient(circle_at_center,#3a414b_0_4px,#22272f_4px_6px,transparent_6px)] bg-[size:30px_14px] bg-repeat-x"
            />
          </div>
          {/* Edge fades */}
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-[2] w-[7%] bg-[linear-gradient(to_right,#1b1f26,transparent)]" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-[2] w-[7%] bg-[linear-gradient(to_left,#1b1f26,transparent)]" />

          <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-[3] h-full w-full" />
        </div>
      </div>
    </section>
  );
}

function Card({ b, n, hidden }: { b: EcoBrand; n: number; hidden: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      style={{ "--s": 1, "--o": 1 } as React.CSSProperties}
      className="group relative grid h-[clamp(100px,9.4vw,152px)] w-[clamp(112px,11.4vw,190px)] shrink-0 origin-bottom place-items-center rounded-[12px] bg-[#f7f7f5] text-ink opacity-[var(--o)] shadow-[0_14px_26px_-14px_rgba(0,0,0,0.85)] ring-1 ring-black/5 transition-[translate,box-shadow] duration-300 ease-out [transform:scale(var(--s))] data-[active]:-translate-y-2.5 data-[active]:opacity-100 data-[active]:shadow-[0_0_0_2px_#ff5a1f,0_22px_40px_-14px_rgba(255,90,31,0.55)]"
    >
      <span className="absolute left-3 top-2.5 text-[11px] font-medium tabular-nums text-ink/35">{String(n).padStart(2, "0")}</span>
      <span className="absolute right-3 top-3 h-[6px] w-[6px] rounded-full bg-ink/15 transition-colors duration-300 group-data-[active]:bg-signal" />
      {b.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={b.src}
          alt={b.name}
          decoding="async"
          draggable={false}
          style={{ width: b.h ? "auto" : `${b.w ?? 60}%`, maxHeight: `${b.h ?? 34}%` }}
          className="-mt-2 h-auto max-w-[72%] select-none object-contain"
        />
      ) : (
        <span className="-mt-2 px-4 text-center text-[clamp(14px,1.15vw,18px)] font-semibold leading-[1.1] tracking-[-0.02em]">
          {b.name}
        </span>
      )}
      <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/[0.05] px-2.5 py-[3px] text-[10.5px] font-medium text-ink/55">
        {b.segment}
      </span>
    </li>
  );
}

function ArrowButton({ label, onClick, flip = false }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-paper backdrop-blur transition-colors hover:border-signal hover:bg-signal"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className={flip ? "rotate-180" : ""}>
        <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </button>
  );
}
