"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import type { makeCabin } from "../three/CabinWindow";

declare global {
  interface Window { sccCoverTimeout?: number }
}

function opening(container: HTMLDivElement) {
  const root = document.documentElement;
  if (!root.classList.contains("opening")) return;
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = container.querySelector("canvas")!;
  const fallback = container.querySelector<HTMLElement>(".aperture")!;
  const progress = {dolly:0,lift:0};
  let ready=false;
  let cabin: ReturnType<typeof makeCabin> | undefined;
  let finished=false;
  let deadline: number, fallbackTimer: number;
  const timeline = gsap.timeline({paused:true,defaults:{ease:"power3.out"}});
  let previousLift=-1, previousDolly=-1;
  const resize = () => {
    cabin?.resize();
    cabin?.render(progress.dolly,progress.lift);
  };
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(window.sccCoverTimeout);
    clearTimeout(deadline);
    clearTimeout(fallbackTimer);
    timeline.revert();
    root.classList.remove("opening","unveiling");
    window.removeEventListener("resize",resize);
    window.removeEventListener("scroll",finish);
    window.removeEventListener("keydown",finish);
    media.removeEventListener("change",finish);
    canvas.removeEventListener("webglcontextlost",finish);
    cabin?.dispose();
    canvas.width = canvas.height = 1;
    container.removeAttribute("data-renderer");
  }
  if (media.matches || scrollY>0) { finish(); return; }
  window.addEventListener("scroll",finish,{passive:true});
  window.addEventListener("keydown",finish);
  media.addEventListener("change",finish);
  window.addEventListener("resize",resize);
  canvas.addEventListener("webglcontextlost",finish);

  // Show the brand while the first frame compiles. Keep the same landscape
  // behind both apertures so the camera crosses the seal without a cut.
  async function prepare() {
    try {
      const context = canvas.getContext("webgl2",{alpha:true,antialias:true});
      if (!context) return;
      const {makeCabin} = await import("../three/CabinWindow");
      if (finished || ready) return;
      cabin=makeCabin(canvas,context);
      cabin.render(0,0);
      container.dataset.renderer="three";
    } catch {
      cabin?.dispose();
      cabin=undefined;
    }
  }
  clearTimeout(window.sccCoverTimeout);
  deadline=window.setTimeout(finish,7000);
  timeline.from(".intro-brand img",{scale:.92,y:10,duration:.78})
    .to(".veil",{opacity:0,duration:.69},.69)
    .to(".intro-brand",{y:-30,opacity:0,duration:.44},.85)
    .to(progress,{lift:1,duration:1.17,ease:"power2.inOut"},1.08)
    .to(".blind",{yPercent:-102,ease:"power2.inOut",duration:1.17},1.08)
    .to(progress,{dolly:1,ease:"power2.inOut",duration:2.06},1.59)
    .to(fallback,{scale:()=>Math.max(innerWidth,innerHeight)*1.65/fallback.offsetWidth,ease:"power2.inOut",duration:1.4},2)
    .call(()=>root.classList.add("unveiling"),[],2.84)
    .from("h1 b",{yPercent:128,stagger:.11,duration:1.12},2.85)
    .from(".rise",{opacity:0,y:20,duration:.84,stagger:.13},2.91)
    .from("header,.hero-base",{opacity:0,y:9,duration:.76,stagger:.14},3.12)
    .eventCallback("onUpdate",()=>{
      if (!cabin || (previousDolly === progress.dolly && previousLift === progress.lift)) return;
      cabin.render(progress.dolly,progress.lift);
      previousDolly=progress.dolly;
      previousLift=progress.lift;
    })
    .eventCallback("onComplete",finish);
  function start() {
    if (finished || ready) return;
    ready=true;
    if (timeline.paused()) timeline.play();
  }
  timeline.call(()=>{ if (!ready) timeline.pause(); },[],.62);
  fallbackTimer=window.setTimeout(start,2100);
  void prepare().then(start);
  timeline.play();
  return finish;
}

export default function OpeningAnimation() {
  const cover=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    let finish: (()=>void) | undefined;
    const frame=requestAnimationFrame(()=>{ if (cover.current) finish=opening(cover.current); });
    return ()=>{ cancelAnimationFrame(frame); finish?.(); };
  },[]);
  return <div id="intro" ref={cover} aria-hidden="true">
    <div className="aperture"><div className="blind" /></div>
    <canvas />
    <div className="veil" />
    <div className="intro-brand">
      <Image src="/assets/scc.webp" width={1103} height={874} alt="" priority unoptimized />
    </div>
  </div>;
}
