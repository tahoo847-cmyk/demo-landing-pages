import Image from "next/image";
import { caseStudies, type CaseStudy } from "../../lib/content";
import Pending from "../ui/Pending";

const numerals = ["I","II","III","IV","V","VI"];

// Reusable for future case studies: add an entry to lib/content.ts.
export function CaseStudyRow({item,index}: {item: CaseStudy; index: number}) {
  const rows: [string,string][] = [["Challenge",item.challenge],["Approach",item.approach],["Solution",item.solution],["Outcome",item.outcome]];
  return <div className={"case"+(index%2 ? " case-flip" : "")}>
    <div className="case-media">
      <div className="case-img"><Image src={item.image} alt={item.alt ?? ""} fill sizes="(max-width: 900px) 92vw, 55vw" loading="lazy" quality={90} style={{objectPosition:item.position}}/></div>
      <span className="case-sector">{item.sector}</span>
    </div>
    <div className="case-copy">
      <span className="case-num">{numerals[index]}</span>
      <h3>{item.title}</h3>
      <p className="case-figure"><b>{item.figure}</b><span>{item.figureLabel}</span></p>
      <dl className="case-rows">
        {rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v || <Pending />}</dd></div>)}
      </dl>
      <p className="case-caveat">{item.caveat}</p>
      <a className="discover" href="#contact" aria-label={`Explore case study: ${item.title}. Full write-up pending, ask Mathew`}>Explore case study <svg aria-hidden="true"><use href="#arrow"/></svg></a>
    </div>
  </div>;
}

export default function CaseStudies() {
  return <section id="cases" aria-labelledby="cases-title">
    <div className="cases-head">
      <p className="eyebrow">Selected engagements</p>
      <h2 id="cases-title">Proof, <em>kept honest.</em></h2>
      <p className="cases-sub">Every figure is quoted as published on Mathew’s site, with its own caveat. Fields marked pending are awaiting his approved write-up.</p>
    </div>
    {caseStudies.map((c,i)=><CaseStudyRow item={c} index={i} key={c.title}/>)}
  </section>;
}
