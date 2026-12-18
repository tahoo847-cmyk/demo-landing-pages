"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { contact } from "../../lib/content";

type Status = { kind: "idle" } | { kind: "error"; text: string } | { kind: "handoff"; href: string };

export default function Contact() {
  const [status,setStatus] = useState<Status>({kind:"idle"});
  const [year,setYear] = useState("");
  useEffect(()=>{
    setYear(String(new Date().getFullYear()));
    // "Discuss this program" buttons pre-fill the message.
    const prefill = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLElement>("[data-program]");
      const msg = document.querySelector<HTMLTextAreaElement>("#c-message");
      if (link && msg && !msg.value) msg.value = `I’m interested in the ${link.dataset.program}.`;
    };
    document.addEventListener("click",prefill);
    return ()=>document.removeEventListener("click",prefill);
  },[]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")||"").trim(), email = String(f.get("email")||"").trim();
    if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus({kind:"error",text:"Please add your name and a valid email."});
      e.currentTarget.querySelector<HTMLInputElement>(!name ? "#c-name" : "#c-email")?.focus();
      return;
    }
    const topic = String(f.get("topic"));
    const body = `Name: ${name}\nEmail: ${email}\nCompany: ${f.get("company")||""}\nInterest: ${topic}\n\n${f.get("message")||""}`;
    setStatus({kind:"handoff",href:`mailto:${contact.email}?subject=${encodeURIComponent("Consultation request: "+topic)}&body=${encodeURIComponent(body)}`});
  }

  return <section id="contact" aria-labelledby="contact-title">
    <div className="contact-bg" aria-hidden="true"><Image src="/assets/coast.jpg" alt="" fill sizes="100vw" loading="lazy" quality={90}/></div>
    <div className="contact-inner">
      <div className="contact-copy">
        <p className="eyebrow">Consultation</p>
        <h2 id="contact-title"><span><b>Your next move</b></span> <span><b><em>starts here.</em></b></span></h2>
        <p className="contact-sub">Connect with Mathew D’Adesky to explore how strategic advisory and industry expertise can support your next opportunity.</p>
      </div>
      <form className="contact-form" onSubmit={submit} noValidate>
        <fieldset className="topics"><legend>I’m exploring</legend>
          <label><input type="radio" name="topic" value="Luxury travel growth" defaultChecked/><span>Luxury travel growth</span></label>
          <label><input type="radio" name="topic" value="Marine & air mobility"/><span>Marine &amp; air mobility</span></label>
        </fieldset>
        <label className="field"><span>Name</span><input id="c-name" name="name" autoComplete="name" required aria-invalid={status.kind==="error" ? true : undefined}/></label>
        <label className="field"><span>Email</span><input id="c-email" name="email" type="email" autoComplete="email" required/></label>
        <label className="field"><span>Company</span><input id="c-company" name="company" autoComplete="organization"/></label>
        <label className="field"><span>What should Mathew know?</span><textarea id="c-message" name="message" rows={3}/></label>
        <button className="action" type="submit">Schedule a Consultation <svg aria-hidden="true"><use href="#arrow"/></svg></button>
        <p className="form-status" role="status">
          {status.kind==="error" && status.text}
          {status.kind==="handoff" && <>Online scheduling isn’t connected yet, so nothing has been sent. <a href={status.href}>Email this request to Mathew</a> to continue.</>}
        </p>
      </form>
    </div>
    <footer className="site-foot">
      <div className="foot-hero">
        <p className="foot-line">Navigate. <em>Strategize.</em> Accelerate.</p>
        <a className="foot-mail" href={"mailto:"+contact.email}><span>Write to Mathew</span>{contact.email}<svg aria-hidden="true"><use href="#arrow"/></svg></a>
      </div>
      <div className="foot-grid">
        <div className="foot-id">
          <a href="#home" className="foot-brand" aria-label="Sales Compass Consulting, back to top"><Image src="/assets/scc.webp" width={1103} height={874} alt="" unoptimized loading="lazy"/></a>
          <p><b>Mathew D’Adesky, CTIE</b>Founder, Sales Compass Consulting. Private sales and growth advisory for luxury travel, and marine &amp; air mobility.</p>
        </div>
        <nav className="foot-col" aria-label="Footer">
          <h3>Explore</h3>
          <a href="#approach">Approach</a><a href="#services">Services</a><a href="#cases">Case studies</a><a href="#programs">Programs</a><a href="#contact">Consultation</a>
        </nav>
        <div className="foot-col">
          <h3>Practices</h3>
          <span>Luxury Travel Advisory</span><span>Marine &amp; Yachting</span><span>Aviation &amp; Air Mobility</span><span>US Sales Representation</span>
        </div>
        <div className="foot-col">
          <h3>Connect</h3>
          <a href={"mailto:"+contact.email}>Email</a>
          {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a>}
          <a href="#contact">Schedule a consultation</a>
        </div>
      </div>
      <div className="foot-base">
        <span>© {year} Sales Compass Consulting. All rights reserved.</span>
        <a href="#home" className="foot-top-link">Back to top <svg aria-hidden="true" viewBox="0 0 22 24"><path d="M11 22V3m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="1.3"/></svg></a>
      </div>
    </footer>
  </section>;
}
