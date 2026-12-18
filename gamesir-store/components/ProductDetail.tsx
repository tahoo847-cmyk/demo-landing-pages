"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Product } from "@/lib/products";
import { money } from "@/lib/products";
import ProductImage from "./ProductImage";
import { useCart } from "./CartContext";

export default function ProductDetail({ p }: { p: Product }) {
  const sp = useSearchParams();
  const [vi, setVi] = useState(Math.max(0, p.variants.findIndex((v) => v.id === sp.get("v"))));
  const [img, setImg] = useState(0); const [qty, setQty] = useState(1); const [tab, setTab] = useState(0);
  const v = p.variants[vi]; const { add } = useCart();
  const views = [v.image, ...(p.gallery ?? [])].filter(Boolean) as string[];
  const cur = views[Math.min(img, views.length - 1)];
  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-14">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-mist">
          <div key={vi + "-" + img} className="absolute inset-0 animate-[pdFade_.5s_ease]"><ProductImage variant={{ ...v, image: cur }} /></div>
          {p.badge && <span className="absolute left-5 top-5 rounded-full bg-base !text-black px-3 py-1 text-xs font-bold uppercase text-white">{p.badge}</span>}
        </div>
        <div className="mt-4 grid grid-cols-4 gap-3">
          {views.map((x, i) => <button key={i} aria-label={`View image ${i + 1}`} onClick={() => setImg(i)} className={`relative aspect-square overflow-hidden rounded-xl bg-mist ring-2 ${i === img ? "ring-ink" : "ring-transparent"}`}><ProductImage variant={{ ...v, image: x }} /></button>)}
        </div>
      </div>
      <div>
        <nav className="mb-3 text-xs text-zinc-400"><Link href="/">Home</Link> / <Link href={`/collections/${p.collections[0]}`} className="capitalize">{p.collections[0]}</Link></nav>
        <h1 className="text-4xl font-semibold md:text-5xl">{p.title}</h1>
        <p className="mt-2 text-zinc-400">{p.subtitle}</p>
        <div className="mt-3 flex items-center gap-2 text-sm"><span className="text-amber-500">★★★★★</span>{p.rating} · {p.reviews} reviews</div>
        <p className="mt-5 text-3xl font-bold">{money(p.price)} {p.compareAt && <><s className="ml-2 text-lg font-normal text-zinc-400">{money(p.compareAt)}</s><span className="ml-2 rounded bg-brand px-2 py-1 align-middle text-xs text-white">Save {money(p.compareAt - p.price)}</span></>}</p>
        <div className="mt-8"><p className="mb-3 text-sm font-semibold">Color: <span className="font-normal">{v.name}</span></p>
          <div className="flex flex-wrap gap-3">{p.variants.map((x, i) => <button key={x.id} onClick={() => { setVi(i); setImg(0); }} aria-label={x.name} title={x.name} className={`relative h-11 w-11 rounded-full ring-2 ring-offset-2 ${i === vi ? "ring-ink" : "ring-white/20"} ${x.available ? "" : "opacity-40"}`} style={{ background: x.swatch }}>{!x.available && <span className="absolute inset-0 m-auto h-[2px] w-full rotate-45 bg-zinc-500" />}</button>)}</div>
        </div>
        <div className="mt-8 flex gap-3">
          <div className="flex items-center rounded-full border border-white/20"><button aria-label="Decrease" className="h-12 w-12" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><span className="w-8 text-center">{qty}</span><button aria-label="Increase" className="h-12 w-12" onClick={() => setQty(Math.min(99, qty + 1))}>+</button></div>
          <button disabled={!v.available} onClick={() => add(p.handle, v.id, qty)} className="btn-primary flex-1 disabled:cursor-not-allowed disabled:bg-zinc-400">{v.available ? `Add to cart · ${money(p.price * qty)}` : "Sold out"}</button>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">{["Free shipping over $49", "30-day returns", "1-year warranty", "Secure checkout"].map((t) => <li key={t} className="rounded-xl bg-mist px-4 py-3">✓ {t}</li>)}</ul>
        <div className="mt-10 border-t">
          <div className="flex gap-6">{["Features", "Description", "Shipping"].map((t, i) => <button key={t} onClick={() => setTab(i)} className={`-mt-px border-t-2 py-4 text-sm font-semibold ${i === tab ? "border-ink" : "border-transparent text-zinc-400"}`}>{t}</button>)}</div>
          {tab === 0 && <ul className="list-disc space-y-2 pl-5 text-zinc-400">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>}
          {tab === 1 && <p className="leading-relaxed text-zinc-400">{p.description}</p>}
          {tab === 2 && <p className="leading-relaxed text-zinc-400">Placeholder: orders ship within 1–2 business days. See the <Link href="/policies/shipping" className="underline">shipping policy</Link>.</p>}
        </div>
      </div>
      <style>{`@keyframes pdFade{from{opacity:0}to{opacity:1}}`}</style>
    </div>
  );
}
