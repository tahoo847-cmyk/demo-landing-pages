import { products } from "@/lib/products";
import ProductCard from "../ProductCard";
import Reveal from "../Reveal";
import Link from "next/link";
export default function FeaturedGrid({ title = "Featured Products", limit = 8 }: { title?: string; limit?: number }) {
  return (
    <Reveal className="wrap py-10 md:py-14">
      <div data-reveal className="mb-6 flex items-end justify-between"><h2 className="h-section">{title}</h2><Link href="/collections/all" className="text-sm text-zinc-400 hover:text-white">View all →</Link></div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">{products.slice(0, limit).map((p) => <div data-reveal key={p.handle}><ProductCard p={p} /></div>)}</div>
    </Reveal>
  );
}
