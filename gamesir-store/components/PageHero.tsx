import Link from "next/link";
export default function PageHero({ title, sub, crumbs }: { title: string; sub?: string; crumbs?: [string, string][] }) {
  return (
    <section className="bg-[#0b0b0b] py-14 text-white md:py-20">
      <div className="wrap">
        {crumbs && <nav aria-label="Breadcrumb" className="mb-4 text-xs text-zinc-400">{crumbs.map(([l, h], i) => <span key={l}>{i > 0 && " / "}{h ? <Link href={h} className="hover:text-white">{l}</Link> : <span className="text-white">{l}</span>}</span>)}</nav>}
        <h1 className="text-4xl font-semibold md:text-5xl">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-zinc-400">{sub}</p>}
      </div>
    </section>
  );
}
