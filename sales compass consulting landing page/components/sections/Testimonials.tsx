"use client";

import Image from "next/image";
import { useState } from "react";
import { testimonials } from "../../lib/content";
import Pending from "../ui/Pending";

// Keep draft slots in content.ts without giving them carousel stops.
const voices = testimonials.filter(t => t.quote.trim());

function Quote({text}: {text: string}) {
  return <blockquote><p>{text.split(" ").map((word,i)=>
    <span key={i}>{i>0 && " "}{/^\d+(?:\.\d+)?[xX]$/.test(word) ? <em>{word}</em> : word}</span>
  )}</p></blockquote>;
}

export default function Testimonials() {
  const [current,setCurrent] = useState(0);
  const total = voices.length;
  function go(step:number) {
    setCurrent(i=>(i+step+total)%total);
  }

  return <section id="voices" aria-labelledby="voices-title">
    <div className="voices-panel">
    <div className="voices-bg" aria-hidden="true"><Image src="/assets/coast.jpg" alt="" fill sizes="100vw" loading="lazy" quality={75}/></div>
    <div className="voices-inner">
      <p className="eyebrow">Client voices</p>
      <h2 id="voices-title" className="sr-only">Client testimonials</h2>
      <div className="quote-mark" aria-hidden="true"><span>“</span></div>
      <div className="voices-stage" aria-live="polite">
        {voices.map((t,i)=>
          <div className={"voice"+(i===current ? " is-on" : "")} key={i} aria-hidden={i!==current} aria-roledescription="testimonial" aria-label={`${i+1} of ${total}`}>
            <Quote text={t.quote} />
            <p className="voice-by"><b>{t.name}</b><span>{t.org}</span></p>
            {t.note && <Pending>{t.note}</Pending>}
          </div>)}
      </div>
      {total===0 && <Pending>Approved client testimonial needed.</Pending>}
      {total>1 ? <div className="voices-nav">
        <button type="button" onClick={()=>go(-1)} aria-label="Previous testimonial"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m6-6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></button>
        <span className="voices-count" aria-hidden="true"><b>{String(current+1).padStart(2,"0")}</b> / {String(total).padStart(2,"0")}</span>
        <button type="button" onClick={()=>go(1)} aria-label="Next testimonial"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></button>
      </div> : <a className="voices-next discover" href="#cases">
        Explore case studies <svg aria-hidden="true"><use href="#arrow"/></svg>
      </a>}
    </div>
    </div>
  </section>;
}
