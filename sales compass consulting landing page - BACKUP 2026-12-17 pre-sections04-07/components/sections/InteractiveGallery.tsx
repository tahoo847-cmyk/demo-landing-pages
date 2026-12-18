"use client";
import Image from "next/image";
import { useState } from "react";

const services = [
  ["land","Luxury Travel Advisory","terrace","I help you choose where to stay, when to go and how to pace each day, from a private villa to a multi-stop escape."],
  ["sea","Marine & Yachting","marine","I compare yachts, cabins and cruising routes with your group in mind, then plan the ports and time ashore."],
  ["air","Private Aviation","aviation","I weigh aircraft range, cabin space and airport access against your schedule, right down to the transfer on arrival."]
];

function Chart() {
  return <svg className="map" aria-hidden="true" viewBox="0 0 1440 960" preserveAspectRatio="xMidYMid slice">
    <defs>
      <pattern id="grid" width="130" height="130" patternUnits="userSpaceOnUse">
        <path d="M0 130V0H130" fill="none" stroke="currentColor" opacity=".13"/>
      </pattern>
      <path id="island" vectorEffect="non-scaling-stroke" d="M-175 0 C-211 -105 -95 -161 -7 -153 S105 -148 116 -89 S183 -48 204 -4 S125 76 95 83 S56 173 -70 164 S-116 76 -175 0Z"/>
      <g id="isobaths">
        {Array.from({length:28},(_,i)=><use key={i} href="#island" transform={"scale("+(1+i*.065)+")"}/>)}
      </g>
    </defs>
    <rect width="1440" height="960" fill="url(#grid)"/>
    <g stroke="currentColor" fill="none" strokeWidth=".85" opacity=".17">
      <use href="#isobaths" transform="translate(-115 795) rotate(32)"/>
      <use href="#isobaths" transform="translate(1400 624) rotate(-62)"/>
      <use href="#isobaths" transform="translate(460 -234) rotate(-34)"/>
    </g>
    <path d="M-80 690 Q50 200 268 406 C690 870 516 135 970 300 S1240 830 1580 670" stroke="currentColor" strokeDasharray="6 8" fill="none" opacity=".6"/>
    <use href="#rose" x="1130" y="100" width="145" height="145" opacity=".34"/>
  </svg>;
}

export default function Gallery() {
  const [open,setOpen] = useState<string | null>(null);
  return <section id="services" aria-labelledby="advisory" onKeyDown={e=>{if(e.key==="Escape") setOpen(null)}}>
    <Chart />
    <div className="gallery-title">
      <p className="eyebrow">SCC Advisory</p>
      <h2 id="advisory">By Land, <em>Sea &amp; Air.</em></h2>
    </div>
    <div className="gallery">
      {services.map(([id,title,photo,description],index)=>
        <article className={id} key={id}>
          <button aria-expanded={open===id} aria-controls={id+"-details"}
            aria-describedby={open===id ? id+"-details" : undefined}
            onClick={()=>setOpen(open===id ? null : id)}>
            <Image sizes="(max-width: 720px) 75vw, (max-width: 900px) 40vw, 28vw" quality={90} src={"/assets/"+photo+".jpg"} alt="" width={623} height={623} loading="lazy"/>
            <span className="index" aria-hidden="true">0{index+1}</span>
            <span className="caption">{title}</span><span className="plus" aria-hidden="true"/>
          </button>
          <p id={id+"-details"} aria-hidden={open!==id}>{description}</p>
        </article>
      )}
    </div>
  </section>;
}
