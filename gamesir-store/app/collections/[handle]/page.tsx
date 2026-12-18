import { notFound } from "next/navigation";
import { collections, inCollection } from "@/lib/products";
import CollectionView from "@/components/CollectionView";
import PageHero from "@/components/PageHero";

export const generateStaticParams = () => Object.keys(collections).map((handle) => ({ handle }));
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) { const { handle } = await params; return { title: collections[handle]?.title ?? "Collection" }; }
export default async function Page({ params, searchParams }: { params: Promise<{ handle: string }>; searchParams: Promise<{ sort?: string }> }) {
  const { handle } = await params; const { sort } = await searchParams; const c = collections[handle]; if (!c) notFound();
  return (<><PageHero title={c.title} sub={c.blurb} crumbs={[["Home", "/"], [c.title, ""]]} /><CollectionView items={inCollection(handle)} initialSort={sort} showPlatform={["all", "limited"].includes(handle)} /></>);
}
