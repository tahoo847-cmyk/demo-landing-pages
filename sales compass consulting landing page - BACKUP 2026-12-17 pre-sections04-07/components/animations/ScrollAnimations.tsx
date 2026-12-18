"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Lenis from "lenis";

function scrollMotion() {
  const lenis = new Lenis({lerp:.115, smoothWheel:true, syncTouch:false, anchors:true});
  const tick = (t: number) => lenis.raf(1000*t);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  const scrub = (trigger: string | Element, start: string, end: string, scrub: number | boolean = .45)=>({trigger,start,end,scrub});
  gsap.to(".view",{yPercent:17,ease:"none",scrollTrigger:scrub("#home","top top","bottom top",true)});
  gsap.to(".hero-copy",{yPercent:-11,ease:"none",scrollTrigger:scrub("#home","top top","bottom top",true)});

  // Keep the approach in normal document flow so the reader always controls the pace.
  gsap.from(".story > *",{y:29,opacity:0,stagger:.17,ease:"power2.out",
    scrollTrigger:scrub("#approach","top 91%","top 26%")});
  gsap.fromTo(".photo",{clipPath:"inset(11% 5% 0% 5%)"},{clipPath:"inset(0% 0% 0% 0%)",
    ease:"power2.out",scrollTrigger:scrub("figure","top 98%","top 38%")});
  gsap.fromTo(".photo img",{yPercent:-6},{yPercent:6,ease:"none",
    scrollTrigger:scrub("figure","top bottom","bottom top")});
  gsap.fromTo(".map",{yPercent:-6},{yPercent:6,ease:"none",
    scrollTrigger:scrub("#services","top bottom","bottom bottom")});
  gsap.utils.toArray<HTMLElement>("article").forEach((card,i)=>{
    gsap.fromTo(card,{clipPath:"inset(0% 0% 100% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",
      ease:"power3.inOut",duration:1.06,scrollTrigger:{trigger:card,start:"clamp(top 98%)",once:true}});
    gsap.fromTo(card,{yPercent:[12,19,9][i]},{yPercent:0,ease:"none",
      scrollTrigger:scrub(card,"top bottom","clamp(bottom top)")});
  });
  return () => {
    gsap.ticker.remove(tick);
    lenis.off("scroll",ScrollTrigger.update);
    lenis.destroy();
  };
}

function hoverMotion() {
  const gallery = document.querySelector("#services")!;
  const hero = document.querySelector<HTMLElement>("#home")!;
  const pan = gsap.quickTo("#panorama","x",{duration:1.3,ease:"power3.out"});
  const tilt = gsap.quickTo("#panorama","y",{duration:1.3,ease:"power3.out"});
  const drift = (event: PointerEvent) => {
    pan((.5-event.clientX/innerWidth)*16);
    tilt((.5-event.clientY/innerHeight)*12);
  };
  const center = () => {pan(0); tilt(0);};
  hero.addEventListener("pointermove",drift);
  hero.addEventListener("pointerleave",center);
  const moves = gsap.utils.toArray<HTMLElement>("article").map(card=>gsap.quickTo(card,"x",{duration:.78,ease:"power3.out"}));
  const shift = (e: Event)=>moves.forEach((move,i)=>move(((e as PointerEvent).clientX/innerWidth-.5)*[24,-36,32][i]));
  const reset = ()=>moves.forEach(move=>move(0));
  gallery.addEventListener("pointermove",shift);
  gallery.addEventListener("pointerleave",reset);
  return () => {
    hero.removeEventListener("pointermove",drift);
    hero.removeEventListener("pointerleave",center);
    gallery.removeEventListener("pointermove",shift);
    gallery.removeEventListener("pointerleave",reset);
  };
}

export default function ScrollAnimations() {
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",scrollMotion);
    media.add("(prefers-reduced-motion: no-preference) and (pointer:fine)",hoverMotion);
    let active=true;
    document.fonts.ready.then(()=>{if(active) ScrollTrigger.refresh()});
    return ()=>{
      active=false;
      media.revert();
    };
  },[]);
  return null;
}
