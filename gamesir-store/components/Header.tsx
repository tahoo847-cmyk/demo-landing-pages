"use client";
import Link from "next/link";
import { useEffect, useState, FormEvent } from "react";
import { useRouter, usePathname } from "next/navigation";
import { nav, site } from "@/lib/site";
import { getProduct, money } from "@/lib/products";
import { useCart } from "./CartContext";
import ProductImage from "./ProductImage";

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const I = { search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm10 3-5.2-5.2", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0", bag: "M6 8h12l-1 13H7L6 8zm3 0V6a3 3 0 0 1 6 0v2", menu: "M3 6h18M3 12h18M3 18h18" };

export default function Header() {
  const { count, setOpen } = useCart();
  const [mega, setMega] = useState<number | null>(null);
  const [mobile, setMobile] = useState(false);
  const [acc, setAcc] = useState<number | null>(null);
  const [search, setSearch] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const router = useRouter(); const path = usePathname();

  useEffect(() => { setMobile(false); setMega(null); setSearch(false); }, [path]);
  useEffect(() => {
    let last = scrollY;
    const on = () => { const y = scrollY; setHidden(y > 300 && y > last); setSolid(y > 40 || path !== "/"); last = y; };
    on();
    addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, [path]);
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const q = new FormData(e.currentTarget).get("q"); router.push(`/search?q=${encodeURIComponent(String(q || ""))}`); };

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 text-white transition-all duration-300 ${hidden && mega === null && !search ? "-translate-y-full" : ""} ${solid || mega !== null || search ? "bg-black/85 backdrop-blur-md" : "bg-transparent"}`} onMouseLeave={() => setMega(null)}>
        <div className="mx-auto flex h-16 max-w-site items-center gap-6 px-5 lg:px-10">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setMobile(true)}><Icon d={I.menu} /></button>
          <Link href="/" className="text-xl font-extrabold tracking-tight max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2">{site.name}</Link>
          <nav className="absolute left-1/2 hidden h-full -translate-x-1/2 lg:flex" aria-label="Main">
            {nav.map((n, i) => (
              <div key={n.label} className="flex h-full items-center" onMouseEnter={() => setMega(n.mega ? i : null)}>
                <Link href={n.href} className={`nav-link relative px-4 text-sm font-medium text-white/85 hover:text-white ${mega === i ? "is-active" : ""}`}>{n.label}</Link>
              </div>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <button aria-label="Search" onClick={() => setSearch((s) => !s)} className="hover:text-brand"><Icon d={I.search} /></button>
            <Link href="/pages/contact" aria-label="Account" className="hidden hover:text-brand sm:block"><Icon d={I.user} /></Link>
            <button aria-label="Open cart" onClick={() => setOpen(true)} className="relative hover:text-brand"><Icon d={I.bag} />
              {count > 0 && <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-brand px-1 text-[10px] font-bold">{count}</span>}
            </button>
          </div>
        </div>
        {/* Mega menu */}
        {nav.map((n, i) => n.mega && (
          <div key={n.label} onMouseEnter={() => setMega(i)} className={`absolute inset-x-0 top-full hidden origin-top border-t border-white/10 bg-black/95 text-ink shadow-2xl backdrop-blur-md transition-all duration-300 lg:block ${mega === i ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}>
            <div className="mx-auto flex max-w-site gap-16 px-10 py-10">
              {n.mega.map((col) => (
                <div key={col.title} className="min-w-[180px]">
                  <p className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">{col.title}</p>
                  <ul className="space-y-3">{col.links.map((l) => <li key={l.label}><Link href={l.href} className="font-medium hover:text-brand">{l.label}</Link></li>)}</ul>
                </div>
              ))}
              <div className="ml-auto flex gap-5">
                {n.featured?.map((h) => { const p = getProduct(h)!; return (
                  <Link key={h} href={`/products/${h}`} className="group w-60">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-mist"><ProductImage variant={p.variants[0]} className="transition-transform duration-500 group-hover:scale-105" /></div>
                    <p className="mt-3 text-sm font-semibold">{p.title}</p><p className="text-sm text-zinc-400">{money(p.price)}</p>
                  </Link>); })}
              </div>
            </div>
          </div>
        ))}
        {/* Search bar */}
        <div className={`absolute inset-x-0 top-full border-t border-white/10 bg-black/95 text-ink shadow-xl transition-all duration-300 ${search ? "visible opacity-100" : "invisible opacity-0"}`}>
          <form onSubmit={submit} className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-6">
            <input name="q" autoFocus={search} placeholder="Search products…" className="flex-1 border-b border-white/40 bg-transparent py-2 text-lg outline-none" />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </header>
      {mega !== null && <div className="fixed inset-0 z-40 hidden bg-black/40 lg:block" onMouseEnter={() => setMega(null)} />}
      {/* Mobile nav */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${mobile ? "" : "pointer-events-none"}`}>
        <div onClick={() => setMobile(false)} className={`absolute inset-0 bg-black/50 transition-opacity ${mobile ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute left-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-base transition-transform duration-300 ${mobile ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between border-b px-5 py-4"><span className="text-xl font-extrabold">{site.name}</span><button aria-label="Close menu" className="text-2xl" onClick={() => setMobile(false)}>×</button></div>
          <ul className="px-5">
            {nav.map((n, i) => (
              <li key={n.label} className="border-b">
                {n.mega ? (<>
                  <button className="flex w-full items-center justify-between py-4 text-lg font-semibold" onClick={() => setAcc(acc === i ? null : i)} aria-expanded={acc === i}>{n.label}<span className={`transition-transform ${acc === i ? "rotate-45" : ""}`}>+</span></button>
                  <div className={`grid transition-all duration-300 ${acc === i ? "grid-rows-[1fr] pb-4" : "grid-rows-[0fr]"}`}><ul className="overflow-hidden">{n.mega.flatMap((c) => c.links).map((l) => <li key={l.label}><Link href={l.href} className="block py-2 text-zinc-400">{l.label}</Link></li>)}</ul></div>
                </>) : <Link href={n.href} className="block py-4 text-lg font-semibold">{n.label}</Link>}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
