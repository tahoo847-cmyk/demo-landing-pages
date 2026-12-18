"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import ProductCard from "./ProductCard";

const sorts = { featured: "Featured", best: "Best selling", new: "Newest", "price-asc": "Price: low to high", "price-desc": "Price: high to low", rating: "Top rated" } as const;
type SortKey = keyof typeof sorts;
const platforms = ["xbox", "pc", "switch", "mobile", "accessories"];

export default function CollectionView({ items, initialSort = "featured", showPlatform = true }: { items: Product[]; initialSort?: string; showPlatform?: boolean }) {
  const [sort, setSort] = useState<SortKey>((initialSort in sorts ? initialSort : "featured") as SortKey);
  const [plat, setPlat] = useState<string[]>([]);
  const [maxPrice, setMax] = useState(150);
  const [inStock, setInStock] = useState(false);
  const [panel, setPanel] = useState(false);
  const list = useMemo(() => {
    let l = items.filter((p) => p.price <= maxPrice && (!plat.length || plat.some((x) => p.collections.includes(x))) && (!inStock || p.variants.some((v) => v.available)));
    const s = [...l];
    if (sort === "best") s.sort((a, b) => b.sales - a.sales);
    if (sort === "new") s.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (sort === "price-asc") s.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") s.sort((a, b) => b.price - a.price);
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    return s;
  }, [items, sort, plat, maxPrice, inStock]);
  const toggle = (x: string) => setPlat((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]));

  const filters = (
    <div className="space-y-8">
      {showPlatform && <div><p className="mb-3 text-sm font-bold uppercase tracking-wider">Platform</p>{platforms.map((x) => <label key={x} className="flex cursor-pointer items-center gap-3 py-1.5 capitalize"><input type="checkbox" checked={plat.includes(x)} onChange={() => toggle(x)} className="h-4 w-4 accent-[var(--brand)]" />{x}</label>)}</div>}
      <div><p className="mb-3 text-sm font-bold uppercase tracking-wider">Max price: ${maxPrice}</p><input type="range" min={10} max={150} step={5} value={maxPrice} onChange={(e) => setMax(+e.target.value)} className="w-full accent-[var(--brand)]" /></div>
      <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-4 w-4 accent-[var(--brand)]" />In stock only</label>
      <button onClick={() => { setPlat([]); setMax(150); setInStock(false); }} className="text-sm underline">Clear all</button>
    </div>
  );
  return (
    <div className="wrap pb-24">
      <div className="sticky top-16 z-30 -mx-5 mb-8 flex items-center justify-between border-b bg-base/95 px-5 py-4 backdrop-blur lg:mx-0 lg:px-0">
        <button className="rounded-full border px-5 py-2 text-sm font-semibold lg:hidden" onClick={() => setPanel(true)}>Filter</button>
        <span className="hidden text-sm text-zinc-400 lg:block">{list.length} products</span>
        <label className="flex items-center gap-2 text-sm">Sort by<select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-full border px-4 py-2 font-semibold">{Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      </div>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          {list.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">{list.map((p) => <ProductCard key={p.handle} p={p} />)}</div> : <p className="py-20 text-center text-zinc-400">No products match these filters.</p>}
        </div>
      </div>
      <div className={`fixed inset-0 z-[70] lg:hidden ${panel ? "" : "pointer-events-none"}`}>
        <div onClick={() => setPanel(false)} className={`absolute inset-0 bg-black/50 transition-opacity ${panel ? "opacity-100" : "opacity-0"}`} />
        <div className={`absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-base p-6 transition-transform duration-300 ${panel ? "translate-y-0" : "translate-y-full"}`}>
          <div className="mb-6 flex justify-between"><b className="text-lg">Filters</b><button onClick={() => setPanel(false)} aria-label="Close filters" className="text-2xl">×</button></div>
          {filters}<button onClick={() => setPanel(false)} className="btn-primary mt-8 w-full">Show {list.length} results</button>
        </div>
      </div>
    </div>
  );
}
