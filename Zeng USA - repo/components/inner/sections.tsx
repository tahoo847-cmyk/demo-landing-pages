import Link from "next/link";
import { PHOTOS, photoSrc, type PhotoKey } from "@/lib/photos";
import { findLink, CONTACT_INFO, phoneHref } from "@/lib/site-map";
import { PrimaryButton } from "@/components/infrastructure/ui";
import { ArrowUpRight } from "@/components/Nav";

/* ------------------------------------------------------------------ */
/* Primitives                                                           */
/* ------------------------------------------------------------------ */

export type Media = { photo: PhotoKey; caption?: string } | { src: string; alt: string; caption?: string };
const mediaSrc = (m: Media, w: number, h: number) => ("photo" in m ? photoSrc(m.photo, w, h) : m.src);
const mediaAlt = (m: Media) => ("photo" in m ? PHOTOS[m.photo].alt : m.alt);

export function Wrap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1680px] px-5 md:px-10 ${className}`}>{children}</div>;
}

export function LabelRow({ label, meta, dark = false }: { label: string; meta?: string; dark?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 border-t pt-4 ${dark ? "border-white/15" : "border-line"}`} data-zr="up">
      <p className="label flex items-center gap-2.5">
        <span className="h-[7px] w-[7px] shrink-0 bg-signal" /> {label}
      </p>
      {meta && <p className={`label hidden text-right sm:block ${dark ? "text-white/45" : "text-mute"}`}>{meta}</p>}
    </div>
  );
}

/** Headline split into masked lines; the last line can be muted or signal-coloured. */
export function Lines({ lines, accent = "mute", cls = "zi-line" }: { lines: string[]; accent?: "mute" | "signal" | "none"; cls?: string }) {
  return (
    <>
      {lines.map((l, i) => (
        <span key={i} className="zi-mask">
          <span className={`${cls} ${i === lines.length - 1 && lines.length > 1 ? (accent === "signal" ? "text-signal" : accent === "mute" ? "text-mute" : "") : ""}`}>
            {l}
          </span>
        </span>
      ))}
    </>
  );
}

export function Head({
  label,
  meta,
  title,
  lead,
  dark = false,
  accent = "mute",
  id,
}: {
  label: string;
  meta?: string;
  title: string[];
  lead?: string;
  dark?: boolean;
  accent?: "mute" | "signal" | "none";
  id?: string;
}) {
  return (
    <>
      <LabelRow label={label} meta={meta} dark={dark} />
      <div className="mt-9 grid gap-6 md:mt-12 lg:grid-cols-12 lg:items-end lg:gap-6">
        <h2 id={id} data-zr="lines" className="text-[clamp(2.1rem,4.6vw,5.2rem)] font-medium leading-[0.96] tracking-[-0.05em] lg:col-span-7">
          <Lines lines={title} accent={dark && accent === "mute" ? "none" : accent} />
        </h2>
        {lead && (
          <p data-zr="up" className={`max-w-[46ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] lg:col-span-4 lg:col-start-9 lg:pb-2 ${dark ? "text-white/70" : "text-ink/75"}`}>
            {lead}
          </p>
        )}
      </div>
    </>
  );
}

function Tick({ dark = false }: { dark?: boolean }) {
  return <span aria-hidden className={`mt-[0.55em] h-[5px] w-[5px] shrink-0 ${dark ? "bg-signal" : "bg-signal"}`} />;
}

export function CallLink({ dark = false }: { dark?: boolean }) {
  return (
    <a
      href={phoneHref(CONTACT_INFO.phone)}
      className={`group inline-flex h-14 items-center gap-3 rounded-full border px-6 text-[15px] font-medium transition-colors duration-500 ${
        dark ? "border-white/25 text-paper hover:border-paper hover:bg-paper hover:text-ink" : "border-ink/20 hover:border-ink hover:bg-ink hover:text-paper"
      }`}
    >
      Call {CONTACT_INFO.phone}
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */

export type Fact = { k: string; v: string };

export function InnerHero({
  eyebrow,
  meta,
  title,
  lead,
  cta = "Get a Quote",
  ctaHref = "/contact#inquiry",
  facts,
  media,
  visual,
  variant = "split",
}: {
  eyebrow: string;
  meta: string;
  title: string[];
  lead: string;
  cta?: string;
  ctaHref?: string;
  facts?: Fact[];
  media?: Media;
  visual?: React.ReactNode;
  variant?: "split" | "band";
}) {
  const figure = (cls: string, w: number, h: number) =>
    visual ? (
      <div className={`zi-hero-media relative overflow-hidden ${cls}`}>{visual}</div>
    ) : media ? (
      <figure className={`zi-hero-media relative overflow-hidden bg-ink-2 ${cls}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaSrc(media, w, h)} alt={mediaAlt(media)} fetchPriority="high" className="zi-photo absolute inset-0 h-full w-full object-cover" />
        <figcaption className="label absolute bottom-3 left-3 rounded-full bg-paper/90 px-2.5 py-1 text-[9.5px] text-ink backdrop-blur">
          {media.caption ?? "Illustrative · Not a ZenG facility"}
        </figcaption>
      </figure>
    ) : null;

  return (
    <section className="relative overflow-x-clip pb-[8vh] pt-[104px] md:pt-[128px]" aria-labelledby="zi-title">
      <div aria-hidden className="zi-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[70%] opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <Wrap className="relative">
        <div className="zi-hero-fade flex items-center justify-between gap-4 border-t border-line pt-4">
          <p className="label flex items-center gap-2.5">
            <span className="h-[7px] w-[7px] shrink-0 bg-signal" /> {eyebrow}
          </p>
          <p className="label hidden text-mute sm:block">{meta}</p>
        </div>

        {variant === "split" ? (
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col lg:col-span-7">
              <h1 id="zi-title" className="text-[clamp(2.6rem,5.8vw,6.6rem)] font-medium leading-[0.94] tracking-[-0.055em]">
                <Lines lines={title} cls="zi-hero-line" />
              </h1>
              <p className="zi-hero-fade mt-8 max-w-[44ch] text-[clamp(16px,1.3vw,20px)] leading-[1.5] text-ink/75">{lead}</p>
              <div className="zi-hero-fade mt-9 flex flex-wrap gap-3">
                <PrimaryButton href={ctaHref}>{cta}</PrimaryButton>
                <CallLink />
              </div>
            </div>
            {figure("aspect-[4/5] w-full rounded-tl-[min(22vw,200px)] sm:aspect-[16/11] lg:col-span-5 lg:aspect-auto lg:min-h-[520px]", 1100, 1300)}
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
              <h1 id="zi-title" className="text-[clamp(2.6rem,6.6vw,7.6rem)] font-medium leading-[0.92] tracking-[-0.058em] lg:col-span-8">
                <Lines lines={title} cls="zi-hero-line" />
              </h1>
              <div className="lg:col-span-4 lg:pb-3">
                <p className="zi-hero-fade max-w-[40ch] text-[clamp(16px,1.25vw,19px)] leading-[1.5] text-ink/75">{lead}</p>
                <div className="zi-hero-fade mt-7 flex flex-wrap gap-3">
                  <PrimaryButton href={ctaHref}>{cta}</PrimaryButton>
                  <CallLink />
                </div>
              </div>
            </div>
            {figure("mt-12 aspect-[4/3] w-full rounded-[22px] sm:aspect-[21/9] md:mt-16", 2200, 940)}
          </>
        )}

        {facts && (
          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 md:mt-16 lg:grid-cols-4">
            {facts.map((f) => (
              <div key={f.k} className="zi-hero-fade border-t border-line pt-4">
                <dt className="text-[clamp(1.35rem,2vw,2rem)] font-medium leading-[1.05] tracking-[-0.035em]">{f.k}</dt>
                <dd className="label mt-2 text-[10.5px] leading-[1.5] text-mute">{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Wrap>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Content sections                                                     */
/* ------------------------------------------------------------------ */

export type Group = { name: string; items: string[] };

/** Capability groups. "columns": editorial columns. "ledger": full-width rows. */
export function Capabilities({
  label,
  meta,
  title,
  lead,
  groups,
  layout = "columns",
  dark = false,
}: {
  label: string;
  meta?: string;
  title: string[];
  lead?: string;
  groups: Group[];
  layout?: "columns" | "ledger";
  dark?: boolean;
}) {
  const cols = groups.length >= 4 ? "lg:grid-cols-4" : groups.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
  return (
    <section className={`relative py-[12vh] md:py-[15vh] ${dark ? "bg-ink text-paper" : ""}`}>
      <Wrap>
        <Head label={label} meta={meta} title={title} lead={lead} dark={dark} />
        {layout === "columns" ? (
          <div data-zr="stagger" className={`mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-20 ${cols}`}>
            {groups.map((g, i) => (
              <div key={g.name} className={`border-t pt-5 ${dark ? "border-white/15" : "border-line"}`}>
                <p className={`font-mono text-[11px] ${dark ? "text-white/45" : "text-mute"}`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-[clamp(1.3rem,1.7vw,1.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">{g.name}</h3>
                <ul className={`mt-5 space-y-2.5 text-[15px] leading-[1.45] ${dark ? "text-white/70" : "text-ink/75"}`}>
                  {g.items.map((it) => (
                    <li key={it} className="flex gap-3">
                      <Tick dark={dark} />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-14 md:mt-20">
            {groups.map((g, i) => (
              <div
                key={g.name}
                data-zr="up"
                className={`grid gap-4 border-t py-7 md:grid-cols-12 md:gap-6 md:py-9 ${dark ? "border-white/15" : "border-line"} ${i === groups.length - 1 ? "border-b" : ""}`}
              >
                <p className={`font-mono text-[11px] md:col-span-1 md:pt-2 ${dark ? "text-white/45" : "text-mute"}`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="text-[clamp(1.5rem,2.3vw,2.4rem)] font-medium leading-[1.02] tracking-[-0.04em] md:col-span-4">{g.name}</h3>
                <ul className={`flex flex-wrap gap-2 md:col-span-7 md:pt-1 ${dark ? "text-white/80" : "text-ink/80"}`}>
                  {g.items.map((it) => (
                    <li key={it} className={`rounded-full border px-3.5 py-1.5 text-[14px] ${dark ? "border-white/15" : "border-line"}`}>
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Wrap>
    </section>
  );
}

export type Step = { t: string; d: string };

/** Numbered method. "rail": horizontal track with drawn line. "stack": large vertical index. */
export function Process({
  label,
  meta,
  title,
  lead,
  steps,
  variant = "rail",
}: {
  label: string;
  meta?: string;
  title: string[];
  lead?: string;
  steps: Step[];
  variant?: "rail" | "stack";
}) {
  return (
    <section className="relative py-[12vh] md:py-[15vh]">
      <Wrap>
        <Head label={label} meta={meta} title={title} lead={lead} accent="signal" />
        {variant === "rail" ? (
          <div className="relative mt-16 md:mt-24">
            <span aria-hidden data-zr="rule" className="absolute left-0 right-0 top-[19px] hidden h-px bg-ink/25 lg:block" />
            <ol data-zr="stagger" className={`grid gap-10 sm:grid-cols-2 lg:gap-6 ${steps.length > 5 ? "lg:grid-cols-6" : steps.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
              {steps.map((s, i) => (
                <li key={s.t} className="relative">
                  <span className="relative z-10 grid h-10 w-10 place-items-center rounded-full border border-ink/20 bg-paper font-mono text-[12px]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-[clamp(1.2rem,1.5vw,1.5rem)] font-medium tracking-[-0.03em]">{s.t}</h3>
                  <p className="mt-2 max-w-[30ch] text-[14.5px] leading-[1.5] text-ink/70">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <ol className="mt-14 md:mt-20">
            {steps.map((s, i) => (
              <li key={s.t} data-zr="up" className={`grid grid-cols-[auto_1fr] items-baseline gap-x-6 border-t border-line py-7 md:grid-cols-12 md:py-9 ${i === steps.length - 1 ? "border-b" : ""}`}>
                <span className="text-[clamp(2.4rem,5vw,5rem)] font-medium leading-[0.9] tracking-[-0.06em] text-signal md:col-span-2">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[clamp(1.4rem,2.2vw,2.3rem)] font-medium tracking-[-0.04em] md:col-span-4">{s.t}</h3>
                <p className="col-span-2 mt-2 max-w-[48ch] text-[15.5px] leading-[1.55] text-ink/70 md:col-span-6 md:mt-0">{s.d}</p>
              </li>
            ))}
          </ol>
        )}
      </Wrap>
    </section>
  );
}

/** Checklist beside a photograph (or a visual). */
export function SplitList({
  label,
  meta,
  title,
  lead,
  points,
  media,
  reverse = false,
  note,
}: {
  label: string;
  meta?: string;
  title: string[];
  lead?: string;
  points: string[];
  media: Media;
  reverse?: boolean;
  note?: string;
}) {
  return (
    <section className="relative py-[12vh] md:py-[15vh]">
      <Wrap>
        <LabelRow label={label} meta={meta} />
        <div className={`mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-center lg:gap-6`}>
          <figure data-zr="par" className={`relative lg:col-span-6 ${reverse ? "lg:order-2 lg:col-start-7" : ""}`}>
            <div data-zr="clip" className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-ink-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaSrc(media, 1400, 1120)} alt={mediaAlt(media)} loading="lazy" className="zi-par zi-photo absolute inset-[-8%_0] h-[116%] w-full object-cover" />
            </div>
            <figcaption className="label mt-3 text-[10px] text-mute">{media.caption ?? "Illustrative photography · Not a ZenG facility"}</figcaption>
          </figure>
          <div className={`lg:col-span-5 ${reverse ? "lg:order-1" : "lg:col-start-8"}`}>
            <h2 data-zr="lines" className="text-[clamp(2rem,3.8vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.05em]">
              <Lines lines={title} />
            </h2>
            {lead && <p data-zr="up" className="mt-6 max-w-[44ch] text-[16px] leading-[1.55] text-ink/75">{lead}</p>}
            <ul data-zr="stagger" className="mt-8 border-t border-line">
              {points.map((p, i) => (
                <li key={p} className="flex items-baseline gap-4 border-b border-line py-4 text-[16px] leading-[1.45]">
                  <span className="font-mono text-[11px] text-signal">{String(i + 1).padStart(2, "0")}</span>
                  {p}
                </li>
              ))}
            </ul>
            {note && <p className="label mt-5 text-[10px] text-mute">{note}</p>}
          </div>
        </div>
      </Wrap>
    </section>
  );
}

/** Wrapper for a page's interactive illustration. */
export function VisualSection({
  label,
  meta,
  title,
  lead,
  children,
  dark = false,
  id,
}: {
  label: string;
  meta?: string;
  title: string[];
  lead?: string;
  children: React.ReactNode;
  dark?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={`relative py-[12vh] md:py-[15vh] ${dark ? "bg-ink text-paper" : ""}`}>
      <Wrap>
        <Head label={label} meta={meta} title={title} lead={lead} dark={dark} />
        <div data-zr="up" className="mt-12 md:mt-16">
          {children}
        </div>
      </Wrap>
    </section>
  );
}

/** Large editorial statement between sections. */
export function Statement({ text, sub }: { text: string; sub?: string }) {
  return (
    <section className="relative py-[10vh] md:py-[12vh]">
      <Wrap>
        <div className="grid gap-6 border-t border-line pt-10 lg:grid-cols-12">
          <p data-zr="up" className="text-[clamp(1.8rem,3.6vw,3.9rem)] font-medium leading-[1.04] tracking-[-0.045em] lg:col-span-9">
            {text}
          </p>
          {sub && <p data-zr="up" className="max-w-[34ch] text-[15px] leading-[1.55] text-ink/70 lg:col-span-3 lg:pt-3">{sub}</p>}
        </div>
      </Wrap>
    </section>
  );
}

/** Two-column comparison table. */
export function Compare({
  label,
  meta,
  title,
  head,
  rows,
}: {
  label: string;
  meta?: string;
  title: string[];
  head: [string, string, string];
  rows: [string, string, string][];
}) {
  return (
    <section className="relative py-[12vh] md:py-[14vh]">
      <Wrap>
        <Head label={label} meta={meta} title={title} />
        <div data-zr="up" className="mt-12 overflow-x-auto md:mt-16">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="label text-[10.5px] text-mute">
                {head.map((h, i) => (
                  <th key={h} scope="col" className={`border-b border-ink/25 py-4 pr-6 font-normal ${i === 2 ? "text-signal" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r[0]} className="border-b border-line align-top">
                  <th scope="row" className="py-5 pr-6 text-[15px] font-medium">{r[0]}</th>
                  <td className="py-5 pr-6 text-[15px] text-ink/60">{r[1]}</td>
                  <td className="py-5 text-[15px] font-medium">{r[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Wrap>
    </section>
  );
}

/** Related services, as editorial rows. */
export function Related({ hrefs, title = ["Often booked together."], label = "Related services" }: { hrefs: string[]; title?: string[]; label?: string }) {
  const links = hrefs.map(findLink);
  return (
    <section className="relative py-[12vh] md:py-[14vh]">
      <Wrap>
        <Head label={label} meta={`${links.length} services`} title={title} />
        <ul className="mt-12 md:mt-16">
          {links.map((l, i) => (
            <li key={l.href} data-zr="up">
              <Link
                href={l.href}
                className={`group grid grid-cols-[auto_1fr_auto] items-center gap-5 border-t border-line py-6 transition-colors duration-500 hover:bg-card md:grid-cols-12 md:gap-6 md:py-8 ${i === links.length - 1 ? "border-b" : ""}`}
              >
                <span className="font-mono text-[11px] text-mute md:col-span-1 md:pl-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="md:col-span-7">
                  <span className="block text-[clamp(1.4rem,2.6vw,2.8rem)] font-medium leading-[1] tracking-[-0.045em] transition-transform duration-500 ease-out-expo group-hover:translate-x-2">
                    {l.label}
                  </span>
                  <span className="mt-2 block text-[14.5px] text-ink/60 md:hidden">{l.blurb}</span>
                </span>
                <span className="hidden text-[15px] text-ink/60 md:col-span-3 md:block">{l.blurb}</span>
                <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 transition-colors duration-500 group-hover:border-signal group-hover:bg-signal group-hover:text-white md:col-span-1 md:justify-self-end md:mr-3">
                  <ArrowUpRight className="transition-transform duration-500 ease-out-expo group-hover:rotate-45" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}

/** Closing consultation band. */
export function Inquiry({ title, lead, cta = "Talk to an Expert", ctaHref = "/contact#inquiry" }: { title: string[]; lead: string; cta?: string; ctaHref?: string }) {
  return (
    <section className="relative px-3 pb-3 md:px-4 md:pb-4">
      <div className="relative overflow-hidden rounded-[28px] bg-ink text-paper">
        <div aria-hidden className="pointer-events-none absolute -right-[10%] -top-[30%] aspect-square w-[55%] rounded-full bg-[radial-gradient(circle,rgba(255,90,31,0.35),transparent_62%)]" />
        <Wrap className="relative py-[12vh] md:py-[14vh]">
          <LabelRow label="Start a project" meta="We reply within one business day" dark />
          <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-6">
            <h2 data-zr="lines" className="text-[clamp(2.4rem,5.6vw,6.4rem)] font-medium leading-[0.94] tracking-[-0.055em] lg:col-span-8">
              <Lines lines={title} accent="signal" />
            </h2>
            <div className="lg:col-span-4 lg:pb-2" data-zr="up">
              <p className="max-w-[38ch] text-[16px] leading-[1.55] text-white/70">{lead}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <PrimaryButton href={ctaHref} dark>
                  {cta}
                </PrimaryButton>
                <CallLink dark />
              </div>
              <a href={`mailto:${CONTACT_INFO.email}`} className="label mt-6 inline-block text-[10.5px] text-white/55 transition-colors hover:text-paper">
                {CONTACT_INFO.email}
              </a>
            </div>
          </div>
        </Wrap>
      </div>
    </section>
  );
}

/** Page shell pieces kept here so every inner page is assembled the same way. */
export function PhotoBand({ media, label }: { media: Media; label?: string }) {
  return (
    <section className="relative py-[4vh]">
      <Wrap>
        <figure data-zr="par" className="relative">
          <div data-zr="clip" className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-ink-2 sm:aspect-[21/8]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaSrc(media, 2200, 840)} alt={mediaAlt(media)} loading="lazy" className="zi-par zi-photo absolute inset-[-8%_0] h-[116%] w-full object-cover" />
          </div>
          <figcaption className="label mt-3 flex justify-between gap-4 text-[10px] text-mute">
            <span>{label}</span>
            <span>{media.caption ?? "Illustrative photography · Not a ZenG facility"}</span>
          </figcaption>
        </figure>
      </Wrap>
    </section>
  );
}
