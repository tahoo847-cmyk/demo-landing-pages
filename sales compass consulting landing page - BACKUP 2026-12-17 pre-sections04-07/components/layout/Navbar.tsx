"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import SoundToggle from "../ui/SoundToggle";

const items = ["Home","Approach","Services"];

export default function Header() {
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState(0);
  const [scrolled,setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = [...document.querySelectorAll("main section")];
    const update = () => {
      setScrolled(scrollY>54);
      const end = scrollY+innerHeight >= document.documentElement.scrollHeight-2;
      setActive(end ? sections.length-1 : sections.findLastIndex(s=>s.getBoundingClientRect().top <= innerHeight*.42));
    };
    const close = (e: KeyboardEvent) => {
      if (e.key==="Escape") { setOpen(false); menu.current?.focus(); }
    };
    const outside = (e: PointerEvent) => { if (e.target instanceof Element && !e.target.closest("header")) setOpen(false); };
    update();
    window.addEventListener("resize",update);
    window.addEventListener("scroll",update,{passive:true});
    document.addEventListener("pointerdown",outside);
    if (open) document.addEventListener("keydown",close);
    return () => {
      window.removeEventListener("resize",update);
      window.removeEventListener("scroll",update);
      document.removeEventListener("keydown",close);
      document.removeEventListener("pointerdown",outside);
    };
  },[open]);
  return <header className={(scrolled ? "scrolled " : "")+(open ? "active" : "")}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)) setOpen(false)}}>
    <a className="brand" aria-label="Sales Compass Consulting home" href="#home" onClick={()=>setOpen(false)}>
      <Image src="/assets/scc.webp" unoptimized width={1103} height={874} priority alt="" />
    </a>
    <SoundToggle />
    <button id="menu" ref={menu} aria-label="Menu" aria-controls="nav" aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/></button>
    <nav id="nav" aria-label="Main">
      {items.map((item,i)=><a key={item} href={"#"+item.toLowerCase()} onClick={()=>setOpen(false)}
        aria-current={active===i ? "location" : undefined}>{item}</a>)}
    </nav>
  </header>;
}
