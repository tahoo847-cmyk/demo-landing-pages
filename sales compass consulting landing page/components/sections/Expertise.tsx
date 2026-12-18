import Image from "next/image";

export default function Approach() {
  return (
    <section id="approach" aria-labelledby="expertise">
      <div className="story">
        <p className="eyebrow">My approach</p>
        <h2 id="expertise" aria-label="Expertise That Goes Beyond the Journey.">
          <span><span>Expertise That</span></span>{" "}
          <span><span>Goes <em>Beyond</em></span></span>{" "}
          <span><span><em>the Journey.</em></span></span>
        </h2>
        <p className="body-copy lead">I help luxury travel businesses win better clients, improve their sales strategies and turn more leads into bookings.</p>
        <p className="body-copy">My background spans luxury travel, cruise, yachting and team leadership. Today SCC brings that same discipline to advisors, agencies and suppliers, and to the electric-vessel and air-mobility companies taking new ways of travel to market.</p>
        <dl className="career">
          <div><dt>$1.48M</dt><dd>monthly sales record, Royal Caribbean &amp; Celebrity</dd></div>
          <div><dt>#1</dt><dd>sales representative, SeaDream Yacht Club</dd></div>
          <div><dt>+23%</dt><dd>yacht sales growth in 90 days, Exclusive Yachts</dd></div>
        </dl>
        <p className="career-note">Career achievements as stated on sales-compass-consulting.com, not SCC client results.</p>
        <a href="#services" className="discover">Explore services <svg aria-hidden="true"><use href="#arrow"/></svg></a>
      </div>
      <figure>
        <div className="photo"><Image sizes="(max-width: 720px) 90vw, 43vw" quality={90} src="/assets/mathew-yacht.webp" width={1078} height={1459} alt="Mathew D’Adesky working aboard a yacht, city skyline behind" loading="lazy" style={{objectPosition:"50% 22%"}}/></div>
        <div className="inset"><Image sizes="(max-width: 720px) 40vw, 18vw" quality={90} src="/assets/mathew-stage.webp" width={549} height={1312} alt="Mathew D’Adesky speaking on stage" loading="lazy"/></div>
        <figcaption>Mathew D’Adesky <span>Founder, SCC</span></figcaption>
      </figure>
    </section>
  );
}
