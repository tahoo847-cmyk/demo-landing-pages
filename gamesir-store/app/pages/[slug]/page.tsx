import { notFound } from "next/navigation";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import { site } from "@/lib/site";

const faqs = [
  ["Which platforms are supported?", "Placeholder answer: each product page lists supported platforms (Xbox, PC, Switch, iOS, Android)."],
  ["How long does shipping take?", "Placeholder answer: most orders ship within 1–2 business days and arrive in 3–7 days."],
  ["What is the warranty?", "Placeholder answer: all controllers include a 1-year limited warranty."],
  ["How do I update firmware?", "Placeholder answer: download the companion app and follow the on-screen steps."],
  ["Can I return a product?", "Placeholder answer: unused items can be returned within 30 days. See the refund policy."],
  ["Do sticks drift?", "Placeholder answer: magnetic TMR / Hall effect sticks are designed to resist drift over time."],
];
const titles: Record<string, string> = { about: "About Us", contact: "Contact & Support", faq: "FAQ" };
export const generateStaticParams = () => Object.keys(titles).map((slug) => ({ slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return { title: titles[(await params).slug] }; }

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; if (!titles[slug]) notFound();
  return (<>
    <PageHero title={titles[slug]} crumbs={[["Home", "/"], [titles[slug], ""]]} />
    {slug === "about" && (<>
      <section className="wrap grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div><p className="text-sm font-bold uppercase tracking-[.3em] text-brand">Our story</p><h2 className="h-section mt-2">Play without limits</h2><p className="mt-5 leading-relaxed text-zinc-400">Placeholder copy for {site.name}. Describe the company&apos;s mission, founding story and commitment to players here once the client provides content.</p></div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl"><Image src="/images/3.webp" alt="" fill sizes="50vw" className="object-cover" /></div>
      </section>
      <section className="bg-[#0b0b0b] py-14 text-white"><div className="wrap grid grid-cols-2 gap-8 text-center md:grid-cols-4">{[["10M+", "Players"], ["100+", "Countries"], ["50+", "Awards"], ["24/7", "Support"]].map(([n, l]) => <div key={l}><p className="font-display text-5xl font-bold text-brand">{n}</p><p className="mt-1 text-zinc-400">{l} (sample)</p></div>)}</div></section>
    </>)}
    {slug === "contact" && (
      <section className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_2fr]">
        <div className="space-y-6">{[["Email", "support@example.com"], ["Hours", "Mon–Fri, 9am–6pm"], ["Response time", "Within 24 hours"]].map(([k, v]) => <div key={k}><p className="text-sm font-bold uppercase tracking-wider text-zinc-400">{k}</p><p className="text-lg font-semibold">{v}</p></div>)}</div>
        <ContactForm />
      </section>
    )}
    {slug === "faq" && (
      <section className="wrap max-w-3xl py-16">{faqs.map(([q, a]) => (
        <details key={q} className="group border-b py-5"><summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold">{q}<span className="text-2xl transition-transform group-open:rotate-45">+</span></summary><p className="mt-3 text-zinc-400">{a}</p></details>
      ))}</section>
    )}
  </>);
}
