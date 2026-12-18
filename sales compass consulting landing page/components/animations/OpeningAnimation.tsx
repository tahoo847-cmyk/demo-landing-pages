"use client";

import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import type { makeCabin } from "../three/CabinWindow";

declare global {
  interface Window { sccCoverTimeout?: number }
}

// The hero is sticky during this range. No playback clock or scroll lock:
// wheel, touch and keyboard all seek the same paused timeline.
export function bindOpening(distance: HTMLElement, skip: ()=>void) {
  const root = document.documentElement;
  const container = document.getElementById("intro")!;
  const canvas = container.querySelector("canvas")!;
  const fallback = container.querySelector<HTMLElement>(".aperture")!;
  const cue = container.querySelector<HTMLButtonElement>(".intro-cue")!;
  const camera = {dolly:0,lift:0,zoom:0};
  let cabin: ReturnType<typeof makeCabin> | undefined;
  let disposed = false;
  let lastProgress = -1;

  clearTimeout(window.sccCoverTimeout);
  root.classList.add("opening");
  let maxZoom = Math.max(innerWidth,innerHeight)*1.65/Math.max(1,fallback.offsetWidth);
  function useFallback() {
    delete container.dataset.renderer;
    cabin?.dispose();
    cabin = undefined;
    if (!disposed) draw();
  }
  function draw() {
    if (cabin) cabin.render(camera.dolly,camera.lift);
    else fallback.style.transform = "scale("+(1+camera.zoom*(maxZoom-1))+")";
  }
  async function prepare() {
    try {
      const {makeCabin} = await import("../three/CabinWindow");
      if (disposed) return;
      const context = canvas.getContext("webgl2",{alpha:true,antialias:true});
      if (!context) return;
      cabin = makeCabin(canvas,context);
      draw();
      container.dataset.renderer = "three";
    } catch {
      useFallback();
    }
  }

  const timeline = gsap.timeline({paused:true,defaults:{ease:"power2.inOut"}});
  timeline
    .to(".intro-cue",{opacity:0,duration:.32},0)
    .fromTo(".intro-brand img",{scale:.92,y:10},{scale:1,y:0,duration:.54},0)
    .to(".veil",{opacity:0,duration:.63},.19)
    .to(".intro-brand",{y:-30,opacity:0,duration:.48},.31)
    .to(camera,{lift:1,duration:1.1},.56)
    .to(".blind",{yPercent:-102,duration:1.1},.56)
    .to(camera,{dolly:1,duration:1.75},1.52)
    .to(camera,{zoom:1,duration:1.55},1.6)
    .fromTo("#panorama",{scale:1.09},{scale:1,duration:1.6,ease:"power2.out"},2.54)
    .to(container,{opacity:0,duration:.3},3.04)
    .fromTo("h1 b",{yPercent:128},{yPercent:0,stagger:.1,duration:.8,ease:"power3.out"},3.04)
    .fromTo(".rise",{opacity:0,y:20},{opacity:1,y:0,duration:.66,stagger:.09,ease:"power3.out"},3.12)
    .fromTo("header,.hero-base",{opacity:0,y:9},{opacity:1,y:0,duration:.65,stagger:.12},3.25);

  function seek(progress:number) {
    if (progress===lastProgress) return;
    lastProgress=progress;
    timeline.progress(progress);
    root.classList.toggle("unveiling",progress>=.73);
    container.inert=progress>.08;
    draw();
  }
  const trigger=ScrollTrigger.create({
    trigger:"#home",start:"top top",end:()=>"+="+distance.offsetHeight*.84,
    onUpdate:self=>seek(self.progress),
    onRefresh:self=>seek(self.progress)
  });
  seek(trigger.progress);
  function resize() {
    cabin?.resize();
    maxZoom=Math.max(innerWidth,innerHeight)*1.65/Math.max(1,fallback.offsetWidth);
    lastProgress=-1;
    seek(trigger.progress);
  }
  function escape(event:KeyboardEvent) {
    if (event.key==="Escape" && trigger.progress<1) skip();
  }
  cue.addEventListener("click",skip);
  window.addEventListener("keydown",escape);
  window.addEventListener("resize",resize);
  canvas.addEventListener("webglcontextlost",useFallback);
  void prepare();
  return ()=>{
    disposed=true;
    cue.removeEventListener("click",skip);
    window.removeEventListener("keydown",escape);
    window.removeEventListener("resize",resize);
    canvas.removeEventListener("webglcontextlost",useFallback);
    trigger.kill();
    timeline.revert();
    root.classList.remove("opening","unveiling");
    fallback.style.removeProperty("transform");
    container.inert=false;
    useFallback();
  };
}

export default function OpeningAnimation() {
  return <div id="intro">
    <div className="aperture" aria-hidden="true"><div className="blind" /></div>
    <canvas aria-hidden="true" />
    <div className="veil" />
    <div className="intro-brand">
      <Image src="/assets/scc.webp" width={1103} height={874} alt="Sales Compass Consulting" priority unoptimized />
    </div>
    <button type="button" className="intro-cue" aria-label="Skip opening and view homepage">Scroll to explore <span aria-hidden="true">↓</span></button>
  </div>;
}
