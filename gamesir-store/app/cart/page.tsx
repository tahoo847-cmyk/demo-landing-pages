"use client";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import CartLines from "@/components/CartLines";
import { money } from "@/lib/products";

export default function Page() {
  const { subtotal, count } = useCart();
  return (
    <div className="wrap py-14">
      <h1 className="text-4xl font-semibold md:text-5xl">Your cart</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div><CartLines />{!count && <div className="text-center"><Link href="/collections/all" className="btn-primary">Continue shopping</Link></div>}</div>
        <aside className="h-fit rounded-2xl bg-mist p-7">
          <div className="flex justify-between"><span>Subtotal</span><b>{money(subtotal)}</b></div>
          <div className="mt-2 flex justify-between text-sm text-zinc-400"><span>Shipping</span><span>{subtotal >= 49 || !subtotal ? "Free" : "Calculated at checkout"}</span></div>
          <label className="mt-6 block text-sm font-semibold">Order note<textarea rows={3} className="mt-2 w-full rounded-xl border p-3 font-normal" /></label>
          <button disabled className="btn-primary mt-6 w-full cursor-not-allowed opacity-60">Checkout (not connected)</button>
          <p className="mt-3 text-center text-xs text-zinc-400">Checkout activates once Shopify is integrated.</p>
        </aside>
      </div>
    </div>
  );
}
