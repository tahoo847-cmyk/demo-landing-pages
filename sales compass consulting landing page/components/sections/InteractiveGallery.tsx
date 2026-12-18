import Image from "next/image";
import styles from "./Services.module.css";

const services = [
  ["land","Luxury Travel Advisory","terrace","Sales systems and growth advisory for independent advisors, agency owners, host agencies and suppliers, built on the SCC Luxury Travel Growth Method."],
  ["sea","Marine & Yachting","marine","From yacht charter sales to electric-vessel commercialization: market opportunity, partnerships, business model and project roadmap."],
  ["air","Aviation & Air Mobility","aviation","Commercialization and market-entry advisory for eVTOL and advanced air mobility teams, and for the destinations preparing to receive them."]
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

function Compass() {
  return <svg className={styles.compass} data-service-ui="" viewBox="0 0 120 120" aria-hidden="true" fill="none">
    <circle cx="60" cy="60" r="58" fill="var(--navy)" stroke="currentColor"/>
    <circle cx="60" cy="60" r="50" stroke="currentColor" opacity=".65" strokeWidth="6" pathLength="60" strokeDasharray=".12 .88"/>
    {[0,120,240].map(angle=>
      <path key={angle} transform={"rotate("+angle+" 60 60)"} d="M60 6v12" stroke="currentColor" strokeWidth="2"/>
    )}
    <g data-needle="">
      <path d="M60 17 69 60 60 103 51 60Z" stroke="currentColor"/>
      <path d="M60 17 69 60 51 60Z" fill="currentColor"/>
      <circle cx="60" cy="60" r="4" stroke="currentColor" fill="var(--navy)"/>
    </g>
  </svg>;
}

export default function Gallery() {
  return <section id="services" className={styles.services} aria-labelledby="advisory">
    <div className={styles.stage} data-services-stage="">
      <Chart />
      <div className={styles.heading} data-service-ui="">
        <p className="eyebrow">SCC Advisory</p>
        <h2 id="advisory">By Land, <em>Sea &amp; Air.</em></h2>
      </div>
      {services.map(([id,title,photo,description],index)=>
        <div key={id} className={styles.chapter} data-chapter={id}>
          <div className={styles.scene} data-scene="">
            <div className={styles.frame} data-service-frame="">
              <Image src={"/assets/"+photo+".jpg"} alt="" width={623} height={623} unoptimized />
            </div>
          </div>
          <span className={styles.counter} data-service-ui="" aria-hidden="true">0{index+1} <i/> 03</span>
          <div className={styles.copy} data-service-ui="" id={id+"-details"}>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      )}
      <Compass />
      <div className={styles.controls} data-service-ui="" role="group" aria-label="Choose a service">
        {services.map(([id,title],index)=>
          <button key={id} type="button" data-route={id} aria-controls={id+"-details"}
            aria-label={id+" — "+title}>
            <span>0{index+1}</span> {id}
          </button>
        )}
      </div>
    </div>
  </section>;
}
