"use client";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination, Navigation } from "swiper/modules";

const slides = [
  { img: "/images/1.webp", title: "Sunset BLVD & Ocean Breeze", cta: "/products/g7-pro-sunset-blvd" },
  { img: "/images/2.webp", title: "Dragon Edition", cta: "/products/g7-pro-dragon" },
  { img: "/images/3.webp", title: "G7 Pro 8K PC", cta: "/products/g7-pro-8k-pc" },
];
export default function Hero() {
  return (
    <section className="hero-swiper relative bg-black md:-mt-16">
      <Swiper modules={[Autoplay, EffectFade, Pagination, Navigation]} effect="fade" loop speed={900} autoplay={{ delay: 5500, disableOnInteraction: false }} pagination={{ clickable: true }} navigation={{ prevEl: ".hero-prev", nextEl: ".hero-next" }}>
        {slides.map((s, i) => (
          <SwiperSlide key={s.img}>
            <div className="relative aspect-[1672/941] w-full">
              <Image src={s.img} alt={s.title} fill priority={i === 0} sizes="100vw" className="object-cover" />
              <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-[18%] bg-gradient-to-t from-base/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-8 flex justify-center md:bottom-[9%]"><Link href={s.cta} className="btn-primary">Learn More</Link></div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
      {["prev", "next"].map((d) => <button key={d} aria-label={d === "prev" ? "Previous" : "Next"} className={`hero-${d} absolute top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-white text-black opacity-80 shadow transition hover:opacity-100 md:h-10 md:w-10 ${d === "prev" ? "left-4 md:left-8" : "right-4 md:right-8"}`}>{d === "prev" ? "‹" : "›"}</button>)}
    </section>
  );
}
