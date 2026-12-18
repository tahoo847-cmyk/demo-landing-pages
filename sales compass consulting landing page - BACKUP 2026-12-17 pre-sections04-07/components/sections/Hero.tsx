import Image from "next/image";
import ConsultationButton from "../ui/ConsultationButton";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section id="home" aria-labelledby="name">
      <div className="view"><Image id="panorama" src="/assets/coast.jpg" fill priority unoptimized alt="Private jet above a yacht cruising a mountainous coast at sunset" /></div>
      <div className="hero-copy">
        <p className="eyebrow rise">Founder of SCC</p>
        <h1 id="name"><span><b>Mathew</b></span> <span><b><em>D’Adesky</em></b></span></h1>
        <p className="role rise"><span>Luxury Travel Consultant</span><span>Marine &amp; Air Mobility Advisor</span></p>
        <ConsultationButton />
      </div>
      <div className="hero-base">
        <a href="#approach" className="explore"><span><svg viewBox="0 0 22 24" aria-hidden="true"><path d="M11 2v19m-7-7 7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></span>Scroll to explore</a>
        <div className="coordinates">
          <div className={styles.promise}>
            <p>Beyond Travel. <em>Beyond Expectations.</em></p>
            <span>Expert guidance across luxury travel, marine experiences and aviation.</span>
          </div>
          <svg aria-hidden="true" viewBox="0 0 80 80" fill="none">
            <circle cx="40" cy="40" r="31" stroke="currentColor" strokeWidth="4" strokeDasharray=".8 3.258"/>
            <path d="M40 7v10m0 46v10M7 40h10m46 0h10" stroke="currentColor"/>
            <path d="M49 19 45 43 31 61 35 37Z" stroke="currentColor"/><path d="M49 19 45 43 35 37Z" fill="currentColor"/>
          </svg>
        </div>
      </div>
    </section>
  );
}
