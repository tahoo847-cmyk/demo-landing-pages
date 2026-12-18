"use client";
import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { products } from "@/lib/products";
import CollectionView from "@/components/CollectionView";

function Results() {
  const q = useSearchParams().get("q") ?? ""; const [v, setV] = useState(q); const router = useRouter();
  useEffect(() => setV(q), [q]);
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = products.filter((p) => terms.every((t) => [p.title, p.subtitle, ...p.collections, ...p.features, ...p.variants.map((x) => x.name)].join(" ").toLowerCase().includes(t)));
  return (<>
    <section className="bg-[#0b0b0b] py-14 text-white"><div className="wrap">
      <h1 className="text-4xl font-semibold md:text-5xl">Search</h1>
      <form onSubmit={(e) => { e.preventDefault(); router.push(`/search?q=${encodeURIComponent(v)}`); }} className="mt-6 flex max-w-2xl gap-3">
        <input value={v} onChange={(e) => setV(e.target.value)} placeholder="Search products…" aria-label="Search" className="flex-1 rounded-full bg-white/10 px-6 py-3 outline-none focus:ring-2 focus:ring-brand" />
        <button className="btn-primary bg-brand">Search</button>
      </form>
      {q && <p className="mt-4 text-zinc-400">{hits.length} result{hits.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;</p>}
    </div></section>
    <div className="pt-6"><CollectionView key={q} items={q ? hits : products} /></div>
  </>);
}
export default function Page() { return <Suspense><Results /></Suspense>; }
