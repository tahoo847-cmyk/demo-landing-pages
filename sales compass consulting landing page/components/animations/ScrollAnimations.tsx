"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Lenis from "lenis";
import { bindOpening } from "./OpeningAnimation";

function scrollMotion() {
  const lenis = new Lenis({lerp:.115, smoothWheel:true, syncTouch:false, anchors:true});
  const tick = (t: number) => lenis.raf(1000*t);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  const scrub = (trigger: string | Element, start: string, end: string, scrub: number | boolean = .45)=>({trigger,start,end,scrub});
  const home = document.querySelector<HTMLElement>("#home")!;
  const stage = home.querySelector<HTMLElement>(".hero-stage")!;
  const foreground = home.querySelector<HTMLElement>(".hero-foreground")!;
  const approach = document.querySelector<HTMLElement>("#approach")!;
  const portrait = approach.querySelector<HTMLElement>("figure")!;
  home.dataset.journey = "";
  const openingDistance = document.getElementById("opening-distance")!;
  const releaseOpening = bindOpening(openingDistance,()=>lenis.scrollTo(openingDistance.offsetHeight,{immediate:true}));
  // The negative margin is the shared screen in the two-column layout.
  const overlap = () => -parseFloat(getComputedStyle(home).marginBottom);
  // Keep the intro and pointer transforms on #panorama independent of scroll.
  const journey = gsap.timeline({
    defaults:{ease:"none"},
    scrollTrigger:{
      trigger:home, start:()=>openingDistance.offsetHeight,
      end:()=>"+="+(home.offsetHeight-stage.offsetHeight-overlap()-openingDistance.offsetHeight),
      scrub:true, invalidateOnRefresh:true,
      onUpdate:self=>{ foreground.inert = self.progress >= .28; }
    }
  });
  journey
    .to(".hero-foreground",{opacity:0,duration:.28},0)
    .to(".hero-copy",{yPercent:-18,duration:.32},0)
    .to(".view",{scale:1.19,transformOrigin:"74% 52%",duration:1},0)
    .to("[data-sea]",{scale:1.085,duration:1},0)
    .to(".hero-jet",{x:435,y:-85,duration:.85},0)
    .fromTo("[data-bearing]",{scale:.28,rotation:-65},{scale:1.12,rotation:12,duration:.82,ease:"power2.out"},.18)
    .to("[data-bearing]",{opacity:.26,duration:.25},.23)
    .fromTo("[data-statement] span",{yPercent:60,opacity:0},{yPercent:0,opacity:1,duration:.25,stagger:.09,ease:"power2.out"},.32)
    .set("[data-statement]",{opacity:1},.31)
    .to("[data-bearing]",{scale:1.75,opacity:0,duration:.22,ease:"power2.in"},.78);

  const transition = gsap.matchMedia();
  transition.add({
    wide:"(min-width:721px) and (min-height:620px)",
    all:"all"
  }, context=>{
    const wide = context.conditions!.wide;
    const passage = gsap.timeline({
      scrollTrigger:{
        trigger:approach, start:"top bottom", end:"top top",
        scrub:true, invalidateOnRefresh:true
      }
    });
    // Only the coast is cropped. The portrait underneath stays at its final
    // size, countering the page movement until its frame aligns with the coast.
    if (wide) {
      const frame = () => {
        const {offsetTop:top, offsetLeft:left, offsetWidth:w, offsetHeight:h} = portrait;
        const right = stage.clientWidth-left-w;
        const bottom = stage.clientHeight-top-h;
        return "inset("+[top,right,bottom,left].map(n=>n+"px").join(" ")+")";
      };
      passage
        .fromTo("#approach .story",{y:()=>-overlap()*.62},{y:0,duration:1,ease:"none"},0)
        .fromTo(portrait,{y:()=>-overlap()},{y:0,duration:1,ease:"none"},0)
        .fromTo(stage,{clipPath:"inset(0px 0px 0px 0px)"},
          {clipPath:frame,duration:.72,ease:"power2.inOut"},0)
        .to(stage,{autoAlpha:0,duration:.34,ease:"sine.inOut"},.66)
        .fromTo("#approach .photo img",{scale:1.15},{scale:1,duration:.45,ease:"power2.out"},.55)
        .fromTo("#approach .inset",{clipPath:"inset(100% 0% 0% 0%)",y:36},{clipPath:"inset(0% 0% 0% 0%)",y:0,duration:.26,ease:"power2.out"},.74)
        .from("#approach figcaption",{opacity:0,y:12,duration:.18},.82);
    } else {
      passage.to(stage,{yPercent:24,duration:1,ease:"none"},0);
      gsap.from("#approach .photo img",{scale:1.14,ease:"power2.out",
        scrollTrigger:scrub(portrait,"top bottom","top 22%",true)});
      gsap.fromTo("#approach .inset",{clipPath:"inset(100% 0% 0% 0%)",y:22},{clipPath:"inset(0% 0% 0% 0%)",y:0,
        scrollTrigger:scrub("#approach .inset","top 98%","top 60%",true)});
    }
    const start = wide ? .39 : .08;
    passage
      .fromTo("[data-statement]",{clipPath:"inset(0% 0% 0% 0%)",yPercent:0},{yPercent:-22,clipPath:"inset(0% 0% 100% 0%)",duration:.3,ease:"power1.inOut"},0)
      .from("#approach .eyebrow",{opacity:0,x:-18,duration:.22},start)
      .from("#expertise > span > span",{yPercent:135,stagger:.055,duration:.29,ease:"power3.out"},start+.04)
      .from("#approach .body-copy",{opacity:0,y:26,stagger:.065,duration:.26,ease:"power2.out"},start+.27);
  });
  const career = approach.querySelector<HTMLElement>(".career")!;
  gsap.from(".career > div",{
    y:22,opacity:0,stagger:.1,duration:.9,ease:"power3.out",
    scrollTrigger:{
      trigger:approach,
      start:()=> "top+=" + (career.offsetTop + approach.querySelector<HTMLElement>(".story")!.offsetTop) + " 90%"
    }
  });

  const services = gsap.matchMedia();
  services.add("(min-width:761px) and (min-height:420px) and (orientation:landscape), (min-width:320px) and (min-height:560px)",()=>serviceMotion(lenis));

  // The shared timeline owns the first case. Later rows keep their reveals.
  gsap.utils.toArray<HTMLElement>(".case").forEach((row,i)=>{
    if (i===0) return;
    const media=row.querySelector(".case-img")!, img=row.querySelector(".case-img img")!;
    gsap.timeline({scrollTrigger:{trigger:row,start:"top 76%"}})
      .fromTo(media,{clipPath:i%2 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:1.5,ease:"expo.inOut"})
      .from(img,{scale:1.22,duration:2.2,ease:"expo.out"},.25)
      .from(row.querySelectorAll(".case-num,.case-copy h3,.case-figure,.case-rows > div,.case-caveat,.case-copy .discover"),
        {y:28,opacity:0,stagger:.07,duration:.95,ease:"power3.out"},.55);
    gsap.fromTo(row.querySelector(".case-media"),{yPercent:5},{yPercent:-5,ease:"none",scrollTrigger:scrub(row,"top bottom","bottom top",true)});
  });

  // 06 Programs: rule lines draw across, names step in.
  gsap.from(".programs-head > *",{y:30,opacity:0,stagger:.14,duration:1.1,ease:"power3.out",scrollTrigger:{trigger:".programs-head",start:"top 80%"}});
  gsap.from(".method li",{x:-14,opacity:0,stagger:.06,duration:.7,ease:"power2.out",scrollTrigger:{trigger:".method",start:"top 88%"}});
  gsap.from(".program",{"--rule":0,duration:1.2,stagger:.08,ease:"power3.inOut",scrollTrigger:{trigger:".program-list",start:"top 82%"}});
  gsap.from(".program-row > *",{y:24,opacity:0,stagger:.025,duration:.8,ease:"power3.out",scrollTrigger:{trigger:".program-list",start:"top 82%"}});

  // 07 Contact: slow push-in on the coast, the headline rises through masks, the form lifts in.
  gsap.fromTo(".contact-bg img",{scale:1.16,yPercent:-4},{scale:1,yPercent:4,ease:"none",scrollTrigger:scrub("#contact","top bottom","bottom bottom",true)});
  gsap.from("#contact h2 b",{yPercent:118,stagger:.12,duration:1.3,ease:"expo.out",scrollTrigger:{trigger:"#contact h2",start:"top 88%"}});
  gsap.from(".contact-copy .eyebrow, .contact-sub",{y:22,opacity:0,stagger:.1,duration:1.1,ease:"power3.out",scrollTrigger:{trigger:"#contact h2",start:"top 88%"}});
  gsap.from(".contact-form",{y:60,opacity:0,duration:1.4,ease:"expo.out",scrollTrigger:{trigger:".contact-form",start:"top 92%"}});

  return () => {
    services.revert();
    transition.revert();
    releaseOpening();
    delete home.dataset.journey;
    foreground.inert=false;
    gsap.ticker.remove(tick);
    lenis.off("scroll",ScrollTrigger.update);
    lenis.destroy();
  };
}

function connectScenes(stage: HTMLElement, voices: HTMLElement, panel: HTMLElement, start: ()=>number) {
  const air = stage.querySelector<HTMLElement>('[data-chapter="air"] [data-scene]')!;
  const frame = air.querySelector<HTMLElement>("[data-service-frame]")!;
  const cases = document.querySelector<HTMLElement>("#cases")!;
  const first = cases.querySelector<HTMLElement>(".case")!;
  const target = first.querySelector<HTMLElement>(".case-media")!;
  const image = target.querySelector<HTMLElement>(".case-img")!;
  const coast = panel.querySelector<HTMLElement>(".voices-bg")!;
  const height = () => panel.offsetHeight;
  const left = () => first.offsetLeft+target.offsetLeft;
  const top = () => first.offsetTop+target.offsetTop;

  // Expand the actual Air frame out of its grid cell. The cell itself never
  // moves, so its original edges can be measured even halfway through a resize.
  gsap.timeline({scrollTrigger:{
    trigger:voices, start, end:"top top", scrub:true, invalidateOnRefresh:true,
    onUpdate:self=>{stage.inert=self.progress>.45;}
  }})
    .fromTo(stage,{"--service-ui":1},{"--service-ui":0,duration:.45,ease:"power1.inOut"},0)
    .fromTo(frame,{top:0,left:0,right:0,bottom:0},{
      top:()=>-air.offsetTop,left:()=>-air.offsetLeft,
      right:()=>air.offsetLeft+air.offsetWidth-stage.offsetWidth,
      bottom:()=>air.offsetTop+air.offsetHeight-stage.offsetHeight,
      duration:1,ease:"power2.inOut"
    },0)
    .fromTo(stage,{"--shade":0},{"--shade":.88,duration:.5},.5);

  // Match the first case's crop using layout coordinates, independent of
  // scroll transforms. The real case takes over at precisely the same bounds.
  const story = gsap.timeline({scrollTrigger:{
    trigger:voices,start:"top top",endTrigger:cases,end:"top top",
    scrub:true,invalidateOnRefresh:true
  }});
  story
    .fromTo(frame.querySelector("img"),{scale:1},{scale:1.09,duration:.5,ease:"none"},0)
    .fromTo(".voices-inner",{autoAlpha:0},{autoAlpha:1,duration:.06},0)
    .fromTo(".quote-mark",{scale:.72},{scale:1,duration:.14,ease:"power2.out"},0)
    .fromTo(".voice blockquote p > span",{opacity:.09},
      {opacity:1,stagger:{amount:.145},duration:.07,ease:"sine.inOut"},.03)
    .fromTo(".voice-by, #voices .pending, .voices-nav, .voices-next",{autoAlpha:0},
      {autoAlpha:1,duration:.07},.21)
    .fromTo(coast,{opacity:0},{opacity:1,duration:.19,ease:"sine.inOut"},.30)
    .to(".voices-inner",{autoAlpha:0,duration:.10,ease:"power1.in"},.49)
    .fromTo(cases,{autoAlpha:0},{autoAlpha:1,duration:.025},.5)
    .fromTo(coast,{"--tint":1},{"--tint":0,duration:.20},.53)
    .fromTo(coast.querySelector("img"),{scale:1.08},{scale:1,duration:.42,ease:"power2.out"},.33)
    .fromTo(coast,{top:0,left:0,right:0,bottom:0},{
      top,left,
      right:()=>panel.clientWidth-left()-image.offsetWidth,
      bottom:()=>height()-top()-image.offsetHeight,
      duration:.34,ease:"power2.inOut"
    },.59)
    .fromTo([cases.querySelector(".cases-head"),first],{y:()=>-height()},
      {y:0,duration:.5,ease:"none"},.5)
    .fromTo(cases.querySelectorAll(".cases-head > *"),{opacity:0,y:22},
      {opacity:1,y:0,duration:.16,stagger:.02},.73)
    .fromTo(first.querySelectorAll(".case-copy > *, .case-sector"),{opacity:0,y:16},
      {opacity:1,y:0,duration:.12,stagger:.015},.79)
    .to(coast,{opacity:0,duration:.07,ease:"none"},.93);
}

function serviceMotion(lenis: Lenis) {
  const section = document.querySelector<HTMLElement>("#services")!;
  const stage = section.querySelector<HTMLElement>("[data-services-stage]")!;
  const chapters = Array.from(stage.querySelectorAll<HTMLElement>("[data-chapter]"));
  const buttons = Array.from(stage.querySelectorAll<HTMLButtonElement>("[data-route]"));
  const needle = stage.querySelector<SVGGElement>("[data-needle]")!;
  const last = chapters.length - 1;
  let current = -1;

  // A shared scroll clock keeps the mask, text and dial reversible, even
  // during a partial wheel gesture. Each interval has a hold at both ends.
  function easeBetween(value: number, start: number, end: number) {
    const t = Math.min(1, Math.max(0, (value-start)/(end-start)));
    return t*t*(3-2*t);
  }

  function render(progress: number) {
    const position = progress * last;
    const step = Math.min(Math.floor(position),last-1);
    const phase = position-step;
    const wipe = easeBetween(phase,.22,.78);
    const index = Math.round(position);
    needle.style.transform = "rotate("+((step+wipe)*360/chapters.length)+"deg)";

    chapters.forEach((chapter,i)=>{
      const local = position-i;
      // Fade the old paragraph first. Bring the next heading into focus
      // before its supporting copy, without translating either text block.
      const title = easeBetween(local,-.54,-.34)*(1-easeBetween(local,.32,.53));
      const body = easeBetween(local,-.46,-.22)*(1-easeBetween(local,.24,.46));
      const reveal = i<=step ? 1 : i===step+1 ? wipe : 0;
      chapter.style.setProperty("--mask-top",(1-reveal)*100+"%");
      chapter.style.setProperty("--title-alpha",String(title));
      chapter.style.setProperty("--body-alpha",String(body));
    });
    if (index === current) return;
    chapters.forEach((chapter,i)=>{
      chapter.toggleAttribute("data-current",i===index);
      if (i===index) buttons[i].setAttribute("aria-current","step");
      else buttons[i].removeAttribute("aria-current");
    });
    current = index;
  }

  render(0);
  section.dataset.scroll = "";
  const voices = document.querySelector<HTMLElement>("#voices")!;
  const panel = voices.querySelector<HTMLElement>(".voices-panel")!;
  section.dataset.story = "";
  // Preserve the original button destinations; expansion starts after Air.
  const serviceEnd = () => voices.offsetTop - stage.offsetHeight*.8;
  connectScenes(stage, voices, panel, serviceEnd);
  const track = ScrollTrigger.create({
    trigger:section, start:"top top",
    end:serviceEnd,
    onUpdate:self=>render(self.progress),
    onRefresh:self=>render(self.progress)
  });

  const jump = (event: MouseEvent)=>{
    const index = buttons.indexOf(event.currentTarget as HTMLButtonElement);
    lenis.scrollTo(track.start + (track.end-track.start)*index/last,{duration:.85});
  };
  buttons.forEach(button=>button.addEventListener("click",jump));
  return ()=>{
    buttons.forEach(button=>{
      button.removeEventListener("click",jump);
      button.removeAttribute("aria-current");
    });
    stage.inert=false;
    delete section.dataset.story;
    delete section.dataset.scroll;
    chapters.forEach(chapter=>{
      chapter.removeAttribute("data-current");
      chapter.style.removeProperty("--mask-top");
      chapter.style.removeProperty("--title-alpha");
      chapter.style.removeProperty("--body-alpha");
    });
    needle.style.removeProperty("transform");
  };
}

function hoverMotion() {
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
  return () => {
    hero.removeEventListener("pointermove",drift);
    hero.removeEventListener("pointerleave",center);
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
