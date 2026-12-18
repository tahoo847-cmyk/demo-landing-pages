"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { scrollToTarget } from "@/components/SmoothScroll";
import Wordmark from "@/components/Wordmark";

type NavItem = { label: string; href?: string };

// Only sections that exist are linked; the rest stay inactive until built.
const ITEMS: NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Infrastructure" },
  { label: "Our Approach" },
  { label: "Industries" },
  { label: "Contact" },
];

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-nav-in]",
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.06, delay: 1.5 }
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
    <header
      ref={ref}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 ease-out-expo ${
        open
          ? "border-b border-line bg-ink"
          : scrolled
          ? "border-b border-line bg-ink/70 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-5 md:h-[72px] md:px-10"
      >
        <a href="#top" onClick={go("#top")} aria-label="Zeng USA — back to top" data-nav-in data-intro>
          <Wordmark />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {ITEMS.map((item) => (
            <li key={item.label} data-nav-in data-intro>
              {item.href ? (
                <a
                  href={item.href}
                  onClick={go(item.href)}
                  className="group flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] text-bone/85 transition-colors hover:text-bone"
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
                  className="group flex cursor-default items-center gap-2 rounded-full px-4 py-2 text-[13.5px] text-bone/45"
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3" data-nav-in data-intro>
          <a
            href="#contact"
            onClick={(e) => e.preventDefault()}
            className="group relative hidden items-center gap-3 overflow-hidden rounded-full bg-bone py-2.5 pl-5 pr-2.5 text-[13.5px] font-medium text-ink sm:inline-flex"
          >
            <span
              aria-hidden
              className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
            />
            <span className="roll relative">
              <span>Let&apos;s Build</span>
              <span aria-hidden>Let&apos;s Build</span>
            </span>
            <span className="relative grid h-7 w-7 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 ease-out-expo group-hover:rotate-[-45deg]">
              <Arrow />
            </span>
          </a>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="relative grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden"
          >
            <span
              className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-out-expo ${
                open ? "rotate-45" : "-translate-y-[3px]"
              }`}
            />
            <span
              className={`absolute h-px w-4 bg-bone transition-transform duration-500 ease-out-expo ${
                open ? "-rotate-45" : "translate-y-[3px]"
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-16 bottom-0 bg-ink/95 backdrop-blur-xl transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="tech-grid flex h-full flex-col justify-between px-5 pb-10 pt-8">
          <ul className="flex flex-col">
            {ITEMS.map((item, i) => (
              <li key={item.label} className="border-b border-line">
                {item.href ? (
                  <a
                    href={item.href}
                    onClick={go(item.href)}
                    className="flex items-baseline justify-between py-5 text-3xl tracking-[-0.03em]"
                  >
                    {item.label}
                    <span className="label text-mute">0{i + 1}</span>
                  </a>
                ) : (
                  <span className="flex items-baseline justify-between py-5 text-3xl tracking-[-0.03em] text-bone/35">
                    {item.label}
                    <span className="label">Soon</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <a
            href="#contact"
            onClick={(e) => e.preventDefault()}
            className="flex items-center justify-between rounded-full bg-bone px-6 py-4 text-base font-medium text-ink"
          >
            Let&apos;s Build <Arrow />
          </a>
        </div>
      </div>
    </header>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={className}>
      <path d="M1 6h10M6.5 1.5 11 6l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
