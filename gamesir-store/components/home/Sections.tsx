"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import Reveal from "../Reveal";
import { site } from "@/lib/site";

const st = (k: string) => `/images/stock/${k}.jpg`;
const Arrows = ({ id }: { id: string }) => (
  <div className="flex gap-2">{["prev", "next"].map((d) => <button key={d} aria-label={d} className={`${id}-${d} grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white transition hover:bg-white hover:text-black disabled:opacity-30`}>{d === "prev" ? "‹" : "›"}</button>)}</div>
);
const Head = ({ t, sub, arrows }: { t: string; sub?: string; arrows?: string }) => (
  <div data-reveal className="mb-6 flex items-end justify-between gap-4"><div><h2 className="h-section">{t}</h2>{sub && <p className="mt-1 text-sm text-zinc-400">{sub}</p>}</div>{arrows && <Arrows id={arrows} />}</div>
);

/* ---------- Media Reviews: portrait cards (260x347) ---------- */
const media = [
  { o: "TECH OUTLET", q: "One of the best controllers we've tested this year.", s: "9/10", img: "s2" },
  { o: "GAME MAG", q: "Drift-free sticks and superb build quality.", s: "Editor's Choice", img: "p1" },
  { o: "REVIEW HUB", q: "A premium feel at a mid-range price.", s: "4.5/5", img: "s6" },
  { o: "PLAY WEEKLY", q: "Latency is practically non-existent.", s: "Recommended", img: "p13" },
  { o: "PC DAILY", q: "The new benchmark for PC controllers.", s: "9.5/10", img: "s1" },
  { o: "CONSOLE CORNER", q: "Gorgeous designs with real substance.", s: "Gold Award", img: "p7" },
];
export function MediaReviews() {
  return (
    <Reveal className="wrap py-10 md:py-14">
      <Head t="Media Reviews" sub="Sample press quotes — replace with real coverage" arrows="mr" />
      <div data-reveal><Swiper modules={[Navigation]} navigation={{ prevEl: ".mr-prev", nextEl: ".mr-next" }} spaceBetween={14} slidesPerView="auto">
        {media.map((m) => (
          <SwiperSlide key={m.o} className="!w-[220px] md:!w-[260px]">
            <article className="group relative aspect-[260/347] overflow-hidden rounded-[10px]">
              <Image src={st(m.img)} alt="" fill sizes="260px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[11px] font-bold tracking-[.2em] text-brand">{m.o}</p>
                <p className="mt-2 text-sm font-medium leading-snug">&ldquo;{m.q}&rdquo;</p>
                <p className="mt-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">{m.s}</p>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper></div>
    </Reveal>
  );
}

/* ---------- What Gamers Say ---------- */
const reviews = [
  { n: "Alex R.", a: "a1", t: "Sticks feel incredibly smooth and the dock is a great bonus.", p: "G7 Pro Sunset BLVD" },
  { n: "Jordan M.", a: "a2", t: "Triggers are super responsive for shooters. Battery lasts all week.", p: "G7 Pro 8K PC" },
  { n: "Sam K.", a: "a5", t: "Gorgeous design — it's the centrepiece of my setup now.", p: "G7 Pro Dragon" },
  { n: "Taylor P.", a: "a6", t: "Works across my PC and Switch without any fuss. Great value.", p: "Cyclone 2" },
  { n: "Chris L.", a: "a4", t: "Zero drift after months of daily ranked play.", p: "Nova Lite" },
];
export function GamersSay() {
  return (
    <Reveal className="wrap py-10 md:py-14">
      <Head t="What Gamers Say" sub="Sample customer reviews" arrows="gs" />
      <div data-reveal><Swiper modules={[Autoplay, Navigation]} autoplay={{ delay: 4500 }} navigation={{ prevEl: ".gs-prev", nextEl: ".gs-next" }} spaceBetween={14} slidesPerView={1.1} breakpoints={{ 768: { slidesPerView: 2.2 }, 1280: { slidesPerView: 3 } }}>
        {reviews.map((r) => (
          <SwiperSlide key={r.n} className="!h-auto">
            <figure className="flex h-full flex-col rounded-[10px] bg-mist p-6">
              <span className="text-sm tracking-widest text-amber-400">★★★★★</span>
              <blockquote className="mt-3 flex-1 leading-relaxed text-zinc-200">&ldquo;{r.t}&rdquo;</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 text-sm">
                <span className="relative h-10 w-10 overflow-hidden rounded-full"><Image src={st(r.a)} alt="" fill sizes="40px" className="object-cover" /></span>
                <span><b className="block">{r.n}</b><span className="text-xs text-zinc-400">Verified buyer · {r.p}</span></span>
              </figcaption>
            </figure>
          </SwiperSlide>
        ))}
      </Swiper></div>
    </Reveal>
  );
}

/* ---------- Technology & Innovation: expanding cards ---------- */
const techs = [
  { t: "TMR Anti-Drift Sticks", d: "Tunnel magnetoresistance sensing for precise, drift-free control with ultra-low power draw.", img: "p13" },
  { t: "Hall Effect Technology", d: "Contactless magnetic triggers and sticks that keep their accuracy for years.", img: "p5" },
  { t: "8000Hz / 0.25ms End-to-End Latency", d: "A wired polling rate built for the most competitive esports titles.", img: "s1" },
  { t: "Companion Software", d: "Remap buttons, tune dead zones, curves and vibration from desktop or mobile.", img: "s6" },
  { t: "Instant Start-stop Rotor Motor", d: "Crisp, immediate haptics that start and stop in milliseconds.", img: "p1" },
];
export function Tech() {
  const [a, setA] = useState(0);
  return (
    <Reveal className="wrap py-10 md:py-14">
      <Head t="Technology & Innovation" sub="Sample technology copy" />
      <div data-reveal className="flex flex-col gap-3 lg:h-[440px] lg:flex-row">
        {techs.map((x, i) => (
          <button key={x.t} onMouseEnter={() => setA(i)} onClick={() => setA(i)} className={`group relative overflow-hidden rounded-[10px] text-left transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] max-lg:h-56 ${i === a ? "lg:flex-[3.2]" : "lg:flex-1"}`}>
            <Image src={st(x.img)} alt="" fill sizes="(max-width:1024px) 100vw, 50vw" className={`object-cover transition duration-700 ${i === a ? "scale-100 brightness-90" : "scale-110 brightness-50"}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
              <h3 className="text-lg font-bold leading-tight">{x.t}</h3>
              <p className={`mt-2 max-w-md text-sm text-zinc-300 transition-all duration-500 ${i === a ? "opacity-100" : "lg:max-h-0 lg:opacity-0"}`}>{x.d}</p>
            </div>
          </button>
        ))}
      </div>
    </Reveal>
  );
}

/* ---------- Global Brand Ambassadors ---------- */
const amb = [["Player One", "FPS · Pro", "a1"], ["Nova K.", "Streamer", "a2"], ["Riko", "Fighting games", "a3"], ["Dex M.", "Battle royale", "a4"], ["Lena V.", "Content creator", "a6"], ["Marco T.", "Racing", "a5"], ["Kai", "Esports coach", "a7"], ["J. Park", "MOBA · Pro", "a8"]];
export function Ambassadors() {
  return (
    <Reveal className="wrap py-10 md:py-14">
      <Head t="Global Brand Ambassadors" sub="Sample ambassadors — replace with the client's partners" arrows="ba" />
      <div data-reveal><Swiper modules={[Navigation]} navigation={{ prevEl: ".ba-prev", nextEl: ".ba-next" }} spaceBetween={14} slidesPerView={2.2} breakpoints={{ 768: { slidesPerView: 3.3 }, 1280: { slidesPerView: 5 } }}>
        {amb.map(([n, r, img]) => (
          <SwiperSlide key={n}>
            <div className="group relative aspect-[3/4] overflow-hidden rounded-[10px]">
              <Image src={st(img)} alt={n} fill sizes="(max-width:768px) 45vw, 20vw" className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
              <div className="absolute bottom-4 left-4"><p className="font-semibold">{n}</p><p className="text-xs text-zinc-400">{r}</p></div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper></div>
    </Reveal>
  );
}

/* ---------- The Ultimate Unboxing Experience ---------- */
const unbox = [["G7 Pro 8K PC Shadow Edition", "s1", "/products/g7-pro-8k-pc"], ["G7 Pro", "p1", "/products/g7-pro-sunset-blvd"], ["G7 Pro 8K PC Aim Edition", "s2", "/products/g7-pro-8k-pc"], ["G7 Pro Dragon Edition", "p7", "/products/g7-pro-dragon"], ["Cyclone 2", "p5", "/products/cyclone-2"], ["Kaleid Wired", "p10", "/products/kaleid-wired"], ["X2s Mobile", "s8", "/products/x2s-mobile"], ["Nova Lite", "p11", "/products/nova-lite"]];
export function Unboxing() {
  const [play, setPlay] = useState<string | null>(null);
  return (
    <Reveal className="wrap py-10 md:py-14">
      <Head t="The Ultimate Unboxing Experience" sub="Sample video content" />
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {unbox.map(([t, img, href]) => (
          <div data-reveal key={t} className="group overflow-hidden rounded-[10px] bg-mist">
            <button onClick={() => setPlay(t)} className="relative block aspect-video w-full overflow-hidden" aria-label={`Play ${t} unboxing`}>
              <Image src={st(img)} alt="" fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 bg-black/30 transition group-hover:bg-black/10" />
              <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 pl-0.5 text-black transition group-hover:scale-110">▶</span>
            </button>
            <div className="flex items-center justify-between gap-2 p-3.5"><h3 className="text-sm font-medium md:text-base">{t}</h3><Link href={href} className="shrink-0 text-xs text-zinc-400 hover:text-white">Shop →</Link></div>
          </div>
        ))}
      </div>
      {play && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/90 p-4" onClick={() => setPlay(null)} role="dialog" aria-label={play}>
          <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <button aria-label="Close video" onClick={() => setPlay(null)} className="absolute -top-10 right-0 text-3xl">×</button>
            <video src={site.sampleVideo} controls autoPlay playsInline className="aspect-video w-full rounded-xl bg-black" />
          </div>
        </div>
      )}
    </Reveal>
  );
}

/* ---------- JUST IN GAME ---------- */
export function JustInGame() {
  return (
    <Reveal className="relative mt-10 overflow-hidden md:mt-14">
      <div className="relative h-[460px] md:h-[560px]">
        <Image src={st("s3")} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-base via-black/40 to-base" />
        <div className="relative flex h-full flex-col items-center justify-center px-5 text-center">
          <h2 data-reveal className="text-4xl font-semibold tracking-tight md:text-5xl">JUST IN GAME</h2>
          <p data-reveal className="mt-3 max-w-lg text-zinc-300">Join millions of players worldwide. Share your setup, join events and win exclusive drops.</p>
          <div data-reveal className="mt-7 flex gap-3"><Link href="/collections/limited" className="btn-primary">Join the Community</Link><Link href="/pages/about" className="btn-outline">Learn More</Link></div>
        </div>
      </div>
    </Reveal>
  );
}
