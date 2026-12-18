import Image from "next/image";

export default function Approach() {
  return (
    <section id="approach" aria-labelledby="expertise">
      <div className="story">
        <p className="eyebrow">My approach</p>
        <h2 id="expertise">Expertise That<br/>Goes <em>Beyond<br/>the Journey.</em></h2>
        <p className="body-copy">I start with how you want to spend your time. From choosing a quiet villa to matching a yacht to your route, I plan each detail around the way you travel.</p>
        <p className="body-copy">I coordinate flight times, dock transfers and sailing windows so you can step off the plane and onto the water.</p>
        <a href="#services" className="discover">Explore services <svg aria-hidden="true"><use href="#arrow"/></svg></a>
      </div>
      <figure><div className="photo"><Image sizes="(max-width: 720px) 80vw, 40vw" quality={90} src="/assets/cabin.jpg" width="623" height="623" alt="Mediterranean coastline seen from the cabin of a private jet" loading="lazy"/></div><figcaption>The approach <span>By air, by sea</span></figcaption></figure>
    </section>
  );
}
