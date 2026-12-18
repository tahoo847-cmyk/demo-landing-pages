import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
const pol: Record<string, string> = { privacy: "Privacy Policy", terms: "Terms of Service", shipping: "Shipping Policy", refund: "Refund Policy", warranty: "Warranty Policy" };
export const generateStaticParams = () => Object.keys(pol).map((slug) => ({ slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return { title: pol[(await params).slug] }; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = pol[slug]; if (!t) notFound();
  return (<>
    <PageHero title={t} sub="Template — replace with the client's legal text." />
    <article className="wrap max-w-3xl space-y-8 py-16 leading-relaxed text-zinc-400">
      {["Overview", "Scope", "Your rights", "Contact"].map((h, i) => <section key={h}><h2 className="mb-2 text-xl font-bold text-ink">{i + 1}. {h}</h2><p>Placeholder policy section. This template provides the structure for the {t.toLowerCase()}; the final wording must come from the client&apos;s legal team.</p></section>)}
    </article>
  </>);
}
