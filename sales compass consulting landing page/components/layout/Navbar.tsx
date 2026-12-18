"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import SoundToggle from "../ui/SoundToggle";

const items = [["Home","home"],["Approach","approach"],["Services","services"],["Cases","cases"],["Programs","programs"],["Contact","contact"]];

export default function Header() {
  const [open,setOpen] = useState(false);
  const [active,setActive] = useState("home");
  const [scrolled,setScrolled] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const sections = [...document.querySelectorAll("main section")];
    const opening = document.getElementById("opening-distance");
    const update = () => {
      setScrolled(scrollY>(opening?.offsetHeight ?? 0)+54);
      const end = scrollY+innerHeight >= document.documentElement.scrollHeight-2;
      const current = end ? sections[sections.length-1] : sections.findLast(s=>s.getBoundingClientRect().top <= innerHeight*.42);
      setActive(current?.id==="voices" ? "services" : current?.id ?? "home");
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
      {items.map(([label,id])=><a key={id} href={"#"+id} onClick={()=>setOpen(false)}
        aria-current={active===id ? "location" : undefined}>{label}</a>)}
    </nav>
  </header>;
}
