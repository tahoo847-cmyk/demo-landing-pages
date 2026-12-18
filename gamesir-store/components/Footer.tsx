"use client";
import Link from "next/link";
import { useState, FormEvent } from "react";
import { footerCols, site } from "@/lib/site";

export default function Footer() {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const sub = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const em = String(new FormData(e.currentTarget).get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return setMsg({ ok: false, t: "Please enter a valid email address." });
    setMsg({ ok: true, t: "Thanks! (Demo — not yet connected to a mailing list.)" }); e.currentTarget.reset();
  };
  return (
    <footer className="bg-[#0b0b0b] text-zinc-400">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-site flex-col gap-6 px-5 py-12 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div><h3 className="text-2xl font-semibold text-white">Join our newsletter</h3><p className="mt-1 text-sm">Subscribe for launches, exclusive drops and 10% off your first order.</p></div>
          <form onSubmit={sub} noValidate className="w-full max-w-md">
            <div className="flex overflow-hidden rounded-full bg-white/10 focus-within:ring-2 focus-within:ring-brand">
              <input name="email" type="email" aria-label="Email" placeholder="Enter your email" className="flex-1 bg-transparent px-5 py-3 text-white outline-none placeholder:text-zinc-400" />
              <button className="bg-brand px-6 font-semibold text-white hover:bg-brand-dark">Subscribe</button>
            </div>
            {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.t}</p>}
          </form>
        </div>
      </div>
      <div className="mx-auto grid max-w-site gap-x-8 px-5 py-12 lg:grid-cols-[1.4fr_repeat(4,1fr)] lg:px-10">
        <div className="mb-8 lg:mb-0">
          <Link href="/" className="text-2xl font-bold text-white">{site.name}</Link>
          <p className="mt-3 max-w-xs text-sm">{site.tagline}.</p>
          <div className="mt-5 flex flex-wrap gap-2">{site.social.map((s) => <a key={s} href="#" aria-label={s} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-xs font-bold text-white transition hover:bg-brand">{s[0]}</a>)}</div>
        </div>
        {footerCols.map((c, i) => (
          <div key={c.title} className="border-b border-white/10 lg:border-0">
            <button className="flex w-full items-center justify-between py-4 text-left text-sm font-bold uppercase tracking-wider text-white lg:pointer-events-none lg:py-0 lg:pb-4" onClick={() => setOpen(open === i ? null : i)}>{c.title}<span className="lg:hidden">{open === i ? "−" : "+"}</span></button>
            <ul className={`space-y-2.5 pb-4 text-sm lg:block ${open === i ? "block" : "hidden"}`}>{c.links.map(([l, h]) => <li key={l}><Link href={h} className="hover:text-white">{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-site flex-col gap-4 px-5 py-6 text-xs lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="flex items-center gap-4">
            <select aria-label="Country / currency" className="rounded border border-white/20 bg-transparent px-3 py-2 text-white"><option className="text-ink">United States (USD $)</option><option className="text-ink">United Kingdom (GBP £)</option><option className="text-ink">European Union (EUR €)</option><option className="text-ink">Canada (CAD $)</option></select>
            <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          </div>
          <div className="flex flex-wrap gap-2">{["VISA", "MC", "AMEX", "PayPal", "Apple Pay", "G Pay", "Shop Pay"].map((p) => <span key={p} className="rounded bg-base px-2 py-1 text-[10px] font-bold text-ink">{p}</span>)}</div>
        </div>
      </div>
    </footer>
  );
}
