import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProduct, products } from "@/lib/products";
import ProductDetail from "@/components/ProductDetail";
import FeaturedGrid from "@/components/home/FeaturedGrid";

export const generateStaticParams = () => products.map((p) => ({ handle: p.handle }));
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) { const p = getProduct((await params).handle); return { title: p?.title, description: p?.subtitle }; }
export default async function Page({ params }: { params: Promise<{ handle: string }> }) {
  const p = getProduct((await params).handle); if (!p) notFound();
  return (<><Suspense><ProductDetail p={p} /></Suspense><FeaturedGrid title="You may also like" limit={4} /></>);
}
