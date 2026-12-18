"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { usePathname } from "next/navigation";
import SiteLink from "@/components/ui/SiteLink";
import { whenReady } from "@/lib/anim";
import Wordmark from "@/components/Wordmark";
import { DC_GROUPS, AI_GROUP, COMPANY_GROUP, type LinkGroup } from "@/lib/site-map";

type Menu = { id: string; label: string; groups: LinkGroup[]; wide?: boolean };

const MENUS: Menu[] = [
  { id: "services", label: "Services", groups: DC_GROUPS, wide: true },
  { id: "ai", label: "AI Solutions", groups: [AI_GROUP] },
  { id: "company", label: "Company", groups: [COMPANY_GROUP] },
];

export default function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [docked, setDocked] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const pathname = usePathname();

  // Close menus on route change.
  useEffect(() => {
    setMenu(null);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  const openSoon = (id: string | null) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setMenu(id), id ? 60 : 180);
  };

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
    return () => {
      window.removeEventListener("keydown", onKey);
      if (open) window.__lenis?.start();
    };
  }, [open]);

  useGSAP(
    (context) => {
      if (prefersReducedMotion()) {
        gsap.set(".nav-shell", { opacity: 1 });
        return;
      }
      return whenReady(() => context.add(() =>
        gsap.fromTo(".nav-shell", { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: 0.2 })
      ));
    },
    { scope: ref }
  );

  // Section links scroll on the homepage and become "/#section" links elsewhere.
  const onHome = pathname === "/";
  const close = () => {
    if (open) window.__lenis?.start();
    setOpen(false);
    setMenu(null);
  };
  const active = MENUS.find((m) => m.id === menu);
  const isCurrent = (m: Menu) => m.groups.some((g) => g.links.some((l) => l.href === pathname));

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
          <SiteLink
            href={onHome ? "#top" : "/"}
            onNavigate={close}
            aria-label={onHome ? "ZenG USA — back to top" : "ZenG USA — home"}
            className="shrink-0"
          >
            <Wordmark />
          </SiteLink>

          <ul className="hidden items-center gap-0.5 lg:flex" onMouseLeave={() => openSoon(null)}>
            {MENUS.map((m) => {
              const on = menu === m.id;
              return (
                <li key={m.id} onMouseEnter={() => openSoon(m.id)}>
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls="nav-mega"
                    onClick={() => setMenu(on ? null : m.id)}
                    className={`group flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13.5px] text-ink transition-colors hover:bg-ink/[0.05] ${on ? "bg-ink/[0.06]" : ""}`}
                  >
                    <span className="roll">
                      <span>{m.label}</span>
                      <span aria-hidden>{m.label}</span>
                    </span>
                    <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden className={`transition-transform duration-300 ${on ? (docked ? "lg:rotate-0" : "rotate-180") : docked ? "lg:rotate-180" : ""}`}>
                      <path d="M1 2.5 4 5.5 7 2.5" stroke="currentColor" strokeWidth="1.3" fill="none" />
                    </svg>
                    {isCurrent(m) && <span className="h-1 w-1 rounded-full bg-signal" aria-hidden />}
                  </button>
                </li>
              );
            })}
            <li onMouseEnter={() => openSoon(null)}>
              <SiteLink
                href="/contact"
                onNavigate={close}
                aria-current={pathname === "/contact" ? "page" : undefined}
                className="group flex rounded-full px-3.5 py-2 text-[13.5px] text-ink transition-colors hover:bg-ink/[0.05]"
              >
                <span className="roll">
                  <span>Contact</span>
                  <span aria-hidden>Contact</span>
                </span>
              </SiteLink>
            </li>
          </ul>

          <div className="flex items-center gap-1.5">
            <SiteLink
              href="/contact"
              onNavigate={close}
              aria-label="Let's Build"
              className={`group hidden h-10 w-10 place-items-center rounded-full bg-ink text-paper transition-all duration-500 ease-out-expo hover:bg-signal sm:grid ${
                docked ? "lg:hidden" : ""
              }`}
            >
              <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
            </SiteLink>
            <SiteLink
              href="/contact"
              onNavigate={close}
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
            </SiteLink>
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

        {/* Desktop mega menu: drops below the bar, or rises above it when docked */}
        <div
          id="nav-mega"
          onMouseEnter={() => window.clearTimeout(hoverTimer.current)}
          onMouseLeave={() => openSoon(null)}
          className={`nav-mega-zone pointer-events-auto absolute left-1/2 hidden w-[min(1040px,calc(100vw-48px))] -translate-x-1/2 lg:block ${
            docked ? "bottom-full mb-2" : "top-full mt-2"
          } transition-[opacity,transform,visibility] duration-500 ease-out-expo ${
            active ? "visible translate-y-0 opacity-100" : `invisible opacity-0 ${docked ? "translate-y-2" : "-translate-y-2"}`
          }`}
        >
          {active && (
            <div className="overflow-hidden rounded-[26px] border border-line bg-card/95 p-3 shadow-[0_30px_80px_-30px_rgba(14,16,19,0.35)] backdrop-blur-xl">
              <div className={`grid gap-2 ${active.wide ? "grid-cols-3" : "grid-cols-[1fr_1.15fr]"}`}>
                {active.wide ? (
                  active.groups.map((g) => (
                    <div key={g.id} className="rounded-[18px] p-3">
                      <p className="label px-2 pb-2 text-[10px] text-mute">{g.label}</p>
                      <ul>
                        {g.links.map((l) => (
                          <MegaLink key={l.href} href={l.href} label={l.label} blurb={l.blurb} current={pathname === l.href} onNavigate={close} />
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <>
                    <ul className="grid grid-cols-2 gap-x-2 p-3">
                      <li className="label col-span-2 px-2 pb-2 text-[10px] text-mute">{active.label}</li>
                      {active.groups[0].links.map((l) => (
                        <MegaLink key={l.href} href={l.href} label={l.label} blurb={l.blurb} current={pathname === l.href} onNavigate={close} />
                      ))}
                    </ul>
                    <div className="relative flex flex-col justify-between overflow-hidden rounded-[18px] bg-ink p-6 text-paper">
                      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,90,31,0.45),transparent_65%)]" />
                      <p className="label relative text-[10px] text-white/50">{active.id === "ai" ? "Applied AI" : "ZenG USA"}</p>
                      <p className="relative mt-6 text-[26px] font-medium leading-[1.05] tracking-[-0.035em]">
                        {active.id === "ai" ? "AI that saves time on real work." : "We build what AI runs on."}
                      </p>
                      <SiteLink href="/contact" scrollTarget="#inquiry" onNavigate={close} className="group relative mt-8 inline-flex items-center gap-3 text-[14px] font-medium">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-signal text-ink transition-transform duration-500 ease-out-expo group-hover:rotate-45">
                          <ArrowUpRight />
                        </span>
                        {active.id === "ai" ? "Book an AI call" : "Talk to an expert"}
                      </SiteLink>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile / tablet menu */}
        <div
          id="mobile-menu" data-lenis-prevent
          className={`pointer-events-auto mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[28px] border border-line bg-card/95 backdrop-blur-xl transition-[opacity,transform,visibility] duration-500 ease-out-expo lg:hidden ${
            open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
          }`}
        >
          <ul className="px-5 pt-2">
            {MENUS.map((m) => {
              const on = mobileGroup === m.id;
              return (
                <li key={m.id} className="border-b border-line-soft">
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setMobileGroup(on ? null : m.id)}
                    className="flex w-full items-baseline justify-between py-4 text-left text-2xl tracking-[-0.03em]"
                  >
                    {m.label}
                    <span className={`label text-mute transition-transform duration-300 ${on ? "rotate-45 text-signal" : ""}`}>+</span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      {m.groups.map((g) => (
                        <div key={g.id} className="pb-3">
                          {m.groups.length > 1 && <p className="label pb-1 pt-1 text-[10px] text-mute">{g.label}</p>}
                          <ul>
                            {g.links.map((l) => (
                              <li key={l.href}>
                                <SiteLink
                                  href={l.href}
                                  onNavigate={close}
                                  aria-current={pathname === l.href ? "page" : undefined}
                                  className={`block py-2 text-[16px] leading-tight ${pathname === l.href ? "text-signal" : "text-ink/85"}`}
                                >
                                  {l.label}
                                  <span className="mt-0.5 block text-[12.5px] text-mute">{l.blurb}</span>
                                </SiteLink>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
            <li>
              <SiteLink href="/contact" onNavigate={close} className="flex items-baseline justify-between py-4 text-2xl tracking-[-0.03em]">
                Contact
                <span className="label text-mute">04</span>
              </SiteLink>
            </li>
          </ul>
          <div className="p-3">
            <SiteLink
              href="/contact"
              onNavigate={close}
              className="flex items-center justify-between rounded-full bg-ink px-6 py-4 text-base font-medium text-paper"
            >
              Let&apos;s Build <ArrowUpRight />
            </SiteLink>
          </div>
        </div>
      </div>
    </header>
  );
}

function MegaLink({ href, label, blurb, current, onNavigate }: { href: string; label: string; blurb: string; current: boolean; onNavigate: () => void }) {
  return (
    <li>
      <SiteLink
        href={href}
        onNavigate={onNavigate}
        aria-current={current ? "page" : undefined}
        className="group flex items-start gap-3 rounded-[14px] px-2 py-2.5 transition-colors hover:bg-ink/[0.05]"
      >
        <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${current ? "bg-signal" : "bg-ink/20 group-hover:bg-signal"}`} />
        <span>
          <span className="block text-[14.5px] font-medium leading-tight tracking-[-0.01em]">{label}</span>
          <span className="mt-0.5 block text-[12.5px] leading-snug text-mute">{blurb}</span>
        </span>
      </SiteLink>
    </li>
  );
}

export function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className={className}>
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
