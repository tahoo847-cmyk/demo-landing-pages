"use client";
import Link from "next/link";
import { useCart } from "./CartContext";
import { getProduct, money } from "@/lib/products";
import ProductImage from "./ProductImage";

export default function CartLines({ compact = false }: { compact?: boolean }) {
  const { lines, setQty, remove, setOpen } = useCart();
  if (!lines.length) return <p className="py-10 text-center text-zinc-400">Your cart is empty.</p>;
  return (
    <ul className="divide-y divide-white/10">
      {lines.map((l) => {
        const p = getProduct(l.handle); const v = p?.variants.find((x) => x.id === l.variantId);
        if (!p || !v) return null;
        return (
          <li key={l.handle + l.variantId} className="flex gap-4 py-4">
            <Link href={`/products/${p.handle}?v=${v.id}`} onClick={() => setOpen(false)} className={`relative shrink-0 overflow-hidden rounded-lg bg-mist ${compact ? "h-20 w-20" : "h-28 w-28"}`}><ProductImage variant={v} /></Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-2"><Link href={`/products/${p.handle}`} onClick={() => setOpen(false)} className="font-semibold leading-tight hover:underline">{p.title}</Link><span className="font-semibold">{money(p.price * l.qty)}</span></div>
              <span className="text-sm text-zinc-400">{v.name}</span>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded-full border border-white/20">
                  <button aria-label="Decrease quantity" className="h-8 w-8" onClick={() => setQty(l.handle, l.variantId, l.qty - 1)}>−</button>
                  <span className="w-8 text-center text-sm">{l.qty}</span>
                  <button aria-label="Increase quantity" className="h-8 w-8" onClick={() => setQty(l.handle, l.variantId, l.qty + 1)}>+</button>
                </div>
                <button className="text-sm text-zinc-400 underline hover:text-ink" onClick={() => remove(l.handle, l.variantId)}>Remove</button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
