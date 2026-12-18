"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { method, programs, type Program } from "../../lib/content";
import Pending from "../ui/Pending";

const numerals = ["I","II","III","IV","V","VI"];
type Days = 30 | 60 | 90;
const money = (n: number) => "$"+n.toLocaleString("en-US");
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Price({p,days}: {p: Program; days: Days}) {
  if (p.prices) return <span className="program-price"><small>{days} days, from</small><b key={days}>{money(p.prices[days])}</b></span>;
  return <span className="program-price"><small>{p.priceNote}</small><b>{p.price}</b></span>;
}

export default function Programs() {
  const [days,setDays] = useState<Days>(30);
  const [open,setOpen] = useState<number | null>(null);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);

  function toggle(i: number) {
    const next = open===i ? null : i;
    if (!reduced()) {
      if (open!==null && bodies.current[open]) gsap.to(bodies.current[open],{height:0,duration:.6,ease:"power3.inOut"});
      const el = next!==null ? bodies.current[next] : null;
      if (el) {
        gsap.fromTo(el,{height:0},{height:"auto",duration:.75,ease:"power3.inOut",onComplete:()=>ScrollTrigger.refresh()});
        gsap.from(el.querySelectorAll(".program-detail > *"),{y:18,opacity:0,stagger:.06,duration:.6,ease:"power3.out",delay:.12});
      }
    }
    setOpen(next);
  }

  function pick(d: Days) {
    setDays(d);
    if (!reduced()) requestAnimationFrame(()=>gsap.from(".program-price b",{yPercent:70,opacity:0,duration:.5,stagger:.03,ease:"power3.out"}));
  }

  return <section id="programs" aria-labelledby="programs-title">
    <div className="programs-head">
      <div>
        <p className="eyebrow">Growth programs</p>
        <h2 id="programs-title">Engagements built <em>around your stage.</em></h2>
      </div>
      <div className="programs-side">
        <p>Built on the SCC Luxury Travel Growth Method:</p>
        <ol className="method">{method.map((m,i)=><li key={m}><span>{numerals[i]}</span>{m}</li>)}</ol>
        <div className="days" role="radiogroup" aria-label="Engagement length">
          {([30,60,90] as Days[]).map(d=><button key={d} type="button" role="radio" aria-checked={days===d} onClick={()=>pick(d)}>{d} days</button>)}
        </div>
      </div>
    </div>
    <ol className="program-list">
      {programs.map((p,i)=><li className={"program"+(open===i ? " is-open" : "")} key={p.name}>
        <button type="button" className="program-row" aria-expanded={open===i} aria-controls={"program-"+i} onClick={()=>toggle(i)}>
          <span className="program-num">{numerals[i]}</span>
          <span className="program-name">{p.name}</span>
          <span className="program-aud">{p.audience}</span>
          <Price p={p} days={days}/>
          <span className="program-toggle" aria-hidden="true"/>
        </button>
        <div className="program-body" id={"program-"+i} ref={el=>{bodies.current[i]=el}} role="region" aria-label={p.name+" details"}
          style={{height: open===i ? "auto" : 0}} inert={open!==i}>
          <div className="program-detail">
            <div><h4>Who it’s for</h4><p>{p.audience || <Pending>Pending</Pending>}</p></div>
            <div><h4>Primary objective</h4><p>{p.objective || <Pending>Pending</Pending>}</p></div>
            <div><h4>Scope of engagement</h4><p>{p.scope || <Pending>Pending</Pending>}</p></div>
            <div><h4>Key deliverables</h4><p>{p.deliverables || <Pending>Pending</Pending>}</p></div>
            <div><h4>Expected value</h4><p>{p.value || <Pending>Pending</Pending>}</p></div>
            <a className="action" href="#contact" data-program={p.name}>Discuss this program <svg aria-hidden="true"><use href="#arrow"/></svg></a>
          </div>
        </div>
      </li>)}
    </ol>
    <p className="programs-note">Prices as listed on sales-compass-consulting.com. Fields marked pending await Mathew’s approved wording; no commitments are implied.</p>
  </section>;
}
