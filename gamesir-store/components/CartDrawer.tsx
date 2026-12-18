"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartContext";
import CartLines from "./CartLines";
import { money } from "@/lib/products";

export default function CartDrawer() {
  const { open, setOpen, count, subtotal } = useCart();
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open, setOpen]);
  const freeAt = 49, left = Math.max(0, freeAt - subtotal);
  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside role="dialog" aria-label="Cart" className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-base transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b px-6 py-5"><h2 className="font-display text-xl font-bold uppercase">Cart ({count})</h2><button aria-label="Close cart" onClick={() => setOpen(false)} className="text-2xl">×</button></div>
        <div className="px-6 pt-4 text-sm">
          {left > 0 ? <>You are <b>{money(left)}</b> away from free shipping.</> : <b>You unlocked free shipping!</b>}
          <div className="mt-2 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${Math.min(100, (subtotal / freeAt) * 100)}%` }} /></div>
        </div>
        <div className="flex-1 overflow-y-auto px-6"><CartLines compact /></div>
        <div className="border-t px-6 py-5">
          <div className="mb-1 flex justify-between text-lg font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <p className="mb-4 text-xs text-zinc-400">Taxes and shipping calculated at checkout.</p>
          <button disabled className="btn-primary w-full cursor-not-allowed opacity-60" title="Checkout connects after Shopify integration">Checkout (not connected)</button>
          <Link href="/cart" onClick={() => setOpen(false)} className="mt-3 block text-center text-sm underline">View cart</Link>
        </div>
      </aside>
    </div>
  );
}
