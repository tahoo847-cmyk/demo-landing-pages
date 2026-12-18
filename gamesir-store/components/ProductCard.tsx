"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { money } from "@/lib/products";
import ProductImage from "./ProductImage";
import { useCart } from "./CartContext";

export default function ProductCard({ p }: { p: Product }) {
  const [vi, setVi] = useState(0); const v = p.variants[vi]; const { add } = useCart();
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[10px] bg-mist transition duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(0,0,0,.5)]">
      <Link href={`/products/${p.handle}?v=${v.id}`} className="relative block aspect-square overflow-hidden bg-[#202020]">
        <ProductImage variant={v} className="transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
        {p.badge && <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-medium lowercase text-white">{p.badge === "New" ? "new" : p.badge}</span>}
        <button onClick={(e) => { e.preventDefault(); if (v.available) add(p.handle, v.id); }} disabled={!v.available}
          className="absolute inset-x-3 bottom-3 translate-y-3 rounded-full bg-white py-2.5 text-xs font-medium text-black opacity-0 transition-all duration-300 hover:bg-zinc-200 group-hover:translate-y-0 group-hover:opacity-100 disabled:bg-zinc-500 max-lg:hidden">
          {v.available ? "Add to cart" : "Sold out"}
        </button>
      </Link>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex gap-1.5">{p.variants.map((x, i) => <button key={x.id} aria-label={x.name} title={x.name} onClick={() => setVi(i)} className={`h-5 w-5 rounded-full ring-1 ring-offset-2 ring-offset-mist ${i === vi ? "ring-white" : "ring-white/20"}`} style={{ background: x.swatch }} />)}</div>
        <Link href={`/products/${p.handle}`} className="mt-2.5 text-xs font-medium leading-snug text-ink hover:text-brand md:text-[13px]"><h3>{p.title}</h3></Link>
        <p className="mt-auto pt-2 text-sm font-semibold">{money(p.price)} {p.compareAt && <s className="ml-1 text-xs font-normal text-zinc-500">{money(p.compareAt)}</s>}</p>
      </div>
    </div>
  );
}
