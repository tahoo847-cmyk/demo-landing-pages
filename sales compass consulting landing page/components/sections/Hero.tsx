import Image from "next/image";
import ConsultationButton from "../ui/ConsultationButton";
import styles from "./Hero.module.css";

// The viewBox matches the original photograph so both moving layers
// stay registered through portrait and landscape crops.
function Coast() {
  return <div className="view">
    <div id="panorama" className={styles.panorama}>
      <div className={styles.frame}>
        <Image src="/assets/coast.jpg" fill priority unoptimized alt="Private jet above a yacht cruising a mountainous coast at sunset" />
        <svg className={styles.sky} aria-hidden="true" viewBox="0 0 1672 941">
          <defs>
            <linearGradient id="sunset" x2="0" y2="1">
              <stop stopColor="#e5ab89"/><stop offset="1" stopColor="#ffbd86"/>
            </linearGradient>
            <filter id="softSky" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="4"/>
            </filter>
            <clipPath id="airframe">
              <path transform="translate(1180 195) scale(.25)" d="M62 82L78 76 204 76 268 121 331 103 344 114 571 54Q615 43 641 60L695 74 689 85 650 106 535 136Q468 170 291 203L306 193 103 200 62 155 73 151 128 191 229 182 186 179 196 156 133 87Z"/>
            </clipPath>
          </defs>
          <path fill="url(#sunset)" filter="url(#softSky)" d="M1181 204H1367V230L1290 255H1181Z"/>
          <g className="hero-jet">
            <image href="/assets/coast.jpg" width="1672" height="941" clipPath="url(#airframe)"/>
          </g>
        </svg>
        <div className={styles.sea} data-sea />
      </div>
    </div>
  </div>;
}

function Bearing() {
  return <svg aria-hidden="true" className={styles.bearing} data-bearing viewBox="0 0 500 500" fill="none" stroke="currentColor">
    <circle cx="250" cy="250" r="220" opacity=".45"/>
    <circle cx="250" cy="250" r="201" strokeDasharray="1 6.016" strokeWidth="7"/>
    {Array.from({length:36},(_,i)=><path key={i} transform={`rotate(${i*10} 250 250)`} d={i%9 ? "M250 40V54" : "M250 30V58"} strokeWidth="1.5" />)}
    <path d="M250 12l5 12h-10Z" fill="currentColor"/>
    <use href="#rose" x="145" y="145" width="210" height="210" opacity=".4"/>
  </svg>
}

export default function Hero() {
  return (
    <section id="home" aria-labelledby="name">
      <div className="hero-stage">
        <Coast />
        <Bearing />
        <div aria-hidden="true" className={styles.statement} data-statement>
          <span>Beyond Travel.</span>
          <span><em>Beyond Expectations.</em></span>
        </div>
        <div className="hero-foreground">
          <div className="hero-copy">
            <p className="eyebrow rise">Founder of SCC <i aria-hidden="true">·</i> CTIE</p>
            <h1 id="name"><span><b>Mathew</b></span> <span><b><em>D’Adesky</em></b></span></h1>
            <p className="role rise"><span>Luxury Travel Sales &amp; Growth Advisor</span><span>Marine &amp; Air Mobility Advisor</span></p>
            <p className="problem rise">Luxury travel brands and mobility innovators rarely lack ambition. Growth stalls in the sales process. Mathew finds where it is getting stuck, and charts the route forward.</p>
            <ConsultationButton />
          </div>
          <div className="hero-base">
            <a href="#approach" className="explore"><span><svg viewBox="0 0 22 24" aria-hidden="true"><path d="M11 2v19m-7-7 7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></span>Scroll to explore</a>
            <div className="coordinates">
              <div className={styles.promise}>
                <p>Beyond Travel. <em>Beyond Expectations.</em></p>
                <span>15+ years in sales and business development, from Royal Caribbean and SeaDream to Navier.</span>
              </div>
              <svg aria-hidden="true" viewBox="0 0 80 80" fill="none">
                <circle cx="40" cy="40" r="31" stroke="currentColor" strokeWidth="4" strokeDasharray=".8 3.258"/>
                <path d="M40 7v10m0 46v10M7 40h10m46 0h10" stroke="currentColor"/>
                <path d="M49 19 45 43 31 61 35 37Z" stroke="currentColor"/><path d="M49 19 45 43 35 37Z" fill="currentColor"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div id="opening-distance" aria-hidden="true" />
    </section>
  );
}
