"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";
import { whenReady } from "@/lib/anim";
import Wordmark from "@/components/Wordmark";

type NavItem = { label: string; href?: string };

// Only sections that exist are linked; the rest stay inactive until built.
const ITEMS: NavItem[] = [
  { label: "About", href: "#vision" },
  { label: "Infrastructure", href: "#infrastructure" },
  { label: "Our Approach", href: "#approach" },
  { label: "Industries", href: "#industries" },
  { label: "Ecosystem", href: "#ecosystem" },
  { label: "Contact", href: "#contact" },
];

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [docked, setDocked] = useState(false);
  const [open, setOpen] = useState(false);

  // Past the hero, the bar condenses into a pill docked at the bottom (desktop).
  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(".nav-shell", { opacity: 1 });
        return;
      }
      return whenReady(() =>
        gsap.fromTo(".nav-shell", { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: 0.2 })
      );
    },
    { scope: ref }
  );

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(href);
  };

  return (
    <header ref={ref} className="pointer-events-none fixed inset-0 z-50">
      <div
        data-docked={docked}
        className="nav-dock absolute left-1/2 top-3 w-[calc(100%-24px)] -translate-x-1/2 transition-[width,transform] duration-[900ms] ease-out-expo md:top-4 md:w-[calc(100%-48px)] lg:data-[docked=true]:w-[720px] lg:data-[docked=true]:translate-y-[calc(100svh-100%-40px)]"
      >
        <nav
          aria-label="Primary"
          data-intro
          className="nav-shell pointer-events-auto flex h-14 items-center justify-between rounded-full border border-line bg-card/80 pl-5 pr-2 backdrop-blur-xl md:h-[58px] md:pl-6"
        >
          <a href="#top" onClick={go("#top")} aria-label="Zeng USA — back to top" className="shrink-0">
            <Wordmark />
          </a>

          <ul className="hidden items-center gap-0.5 lg:flex">
            {ITEMS.map((item) => (
              <li key={item.label}>
                {item.href ? (
                  <a
                    href={item.href}
                    onClick={go(item.href)}
                    className="group flex rounded-full px-3.5 py-2 text-[13.5px] text-ink transition-colors hover:bg-ink/[0.05]"
                  >
                    <span className="roll">
                      <span>{item.label}</span>
                      <span aria-hidden>{item.label}</span>
                    </span>
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    title="Coming soon"
                    className="flex cursor-default rounded-full px-3.5 py-2 text-[13.5px] text-ink/40"
                  >
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <a
              href="#contact"
              onClick={go("#contact")}
              aria-label="Let's Build"
              className={`group hidden h-10 w-10 place-items-center rounded-full bg-ink text-paper transition-all duration-500 ease-out-expo hover:bg-signal sm:grid ${
                docked ? "lg:hidden" : ""
              }`}
            >
              <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
            </a>
            <a
              href="#contact"
              onClick={go("#contact")}
              className="group relative hidden h-10 items-center overflow-hidden rounded-full bg-ink px-5 text-[13.5px] font-medium text-paper sm:inline-flex"
            >
              <span
                aria-hidden
                className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
              />
              <span className="roll relative">
                <span>Let&apos;s Build</span>
                <span aria-hidden>Let&apos;s Build</span>
              </span>
            </a>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative grid h-10 w-10 place-items-center rounded-full bg-ink text-paper lg:hidden"
            >
              <span className={`absolute h-px w-4 bg-current transition-transform duration-500 ease-out-expo ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-current transition-transform duration-500 ease-out-expo ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </nav>

        {/* Mobile / tablet menu */}
        <div
          id="mobile-menu"
          className={`pointer-events-auto mt-2 overflow-hidden rounded-[28px] border border-line bg-card/95 backdrop-blur-xl transition-[opacity,transform,visibility] duration-500 ease-out-expo lg:hidden ${
            open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
          }`}
        >
          <ul className="px-5 pt-3">
            {ITEMS.map((item, i) => (
              <li key={item.label} className="border-b border-line-soft last:border-0">
                {item.href ? (
                  <a href={item.href} onClick={go(item.href)} className="flex items-baseline justify-between py-4 text-2xl tracking-[-0.03em]">
                    {item.label}
                    <span className="label text-mute">0{i + 1}</span>
                  </a>
                ) : (
                  <span className="flex items-baseline justify-between py-4 text-2xl tracking-[-0.03em] text-ink/35">
                    {item.label}
                    <span className="label">Soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <div className="p-3">
            <a
              href="#contact"
              onClick={go("#contact")}
              className="flex items-center justify-between rounded-full bg-ink px-6 py-4 text-base font-medium text-paper"
            >
              Let&apos;s Build <ArrowUpRight />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={className}>
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
