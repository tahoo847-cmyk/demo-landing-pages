"use client";

import { useRef, useState, type FormEvent } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { photoSrc, PHOTOS } from "@/lib/photos";
import { MaskLines } from "@/components/infrastructure/ui";
import { Head, revealHead } from "@/components/industries/parts";
import { INDUSTRIES, REQUIREMENTS } from "./config";
import { sendInquiry } from "@/lib/inquiry-client";
import { CONTACT_INFO } from "@/lib/site-map";
import InquiryHoneypot from "@/components/ui/InquiryHoneypot";

type Fields = { name: string; email: string; company: string; phone: string; industry: string; requirement: string; details: string };
type Errors = Partial<Record<keyof Fields, string>>;
const EMPTY: Fields = { name: "", email: "", company: "", phone: "", industry: "", requirement: "", details: "" };
const ORDER: (keyof Fields)[] = ["name", "email", "company", "phone", "industry", "requirement", "details"];

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please enter your full name.";
  if (!f.email.trim()) e.email = "Please enter your work email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.company.trim()) e.company = "Please enter your company name.";
  if (f.phone.trim() && !/^[+()\d\s.-]{7,20}$/.test(f.phone.trim())) e.phone = "Please enter a valid phone number.";
  if (f.details.trim().length < 10) e.details = "Please share a few details about your project.";
  return e;
}

type Status = "idle" | "sending" | "sent" | "error" | "unconfigured";
const MESSAGES: Record<Exclude<Status, "idle" | "sending">, string> = {
  sent: "Thank you. Your inquiry has been submitted, and ZenG will use your details to respond.",
  error: "Your inquiry could not be submitted. Please check your connection and try again.",
  unconfigured: `Online inquiry submission is not yet enabled, so your details have not been sent. Please email ${CONTACT_INFO.email} or call ${CONTACT_INFO.phone}.`,
};

export default function InquirySection() {
  const root = useRef<HTMLElement>(null);
  const [f, setF] = useState<Fields>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const pending = useRef(false);
  const errors = validate(f);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.fromTo(".cf-item", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: ".cf-form", start: "top 82%", once: true } });
      gsap.fromTo(".iq-photo", { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power3.inOut", scrollTrigger: { trigger: ".iq-photo", start: "top 92%", end: "top 55%", scrub: 0.6 } });
      gsap.fromTo(".iq-vrule", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".cf-form", start: "top 85%", end: "bottom 70%", scrub: 0.6 } });
    },
    { scope: root }
  );

  const set = (k: keyof Fields, v: string) => {
    setF((p) => ({ ...p, [k]: v }));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending.current) return;
    setSubmitted(true);
    const first = ORDER.find((k) => errors[k]);
    if (first) {
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    pending.current = true;
    setStatus("sending");
    const result = await sendInquiry(f, e.currentTarget);
    pending.current = false;
    setStatus(result);
    if (result === "sent") {
      setF(EMPTY);
      setTouched({});
      setSubmitted(false);
    }
  };

  const field = (k: keyof Fields, label: string, o: { type?: string; required?: boolean; auto?: string; area?: boolean; options?: string[]; wide?: boolean } = {}) => {
    const id = `cf-${k}`;
    const err = touched[k] || submitted ? errors[k] : undefined;
    const common = {
      id,
      name: k,
      value: f[k],
      onBlur: () => setTouched((t) => ({ ...t, [k]: true })),
      "aria-invalid": err ? true : undefined,
      "aria-describedby": `${id}-err`,
      "aria-required": o.required || undefined,
      className: "cf-input",
    };
    return (
      <div className={`cf-item cf-field ${o.wide ? "md:col-span-2" : ""}`}>
        <label htmlFor={id} className="label flex items-center gap-2 text-[10px] text-ink/60">
          <span aria-hidden className="cf-dot h-[5px] w-[5px] bg-ink/25" />
          {label}
          {o.required ? <span className="text-signal">*</span> : <span className="normal-case text-mute">(optional)</span>}
        </label>
        <div className="relative">
          {o.options ? (
            <>
              <select {...common} onChange={(e) => set(k, e.target.value)} className="cf-input cursor-pointer pr-8">
                <option value="">Select an option</option>
                {o.options.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </select>
              <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-ink/50">
                <path d="M2 4.5 6 8.5l4-4" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </>
          ) : o.area ? (
            <textarea {...common} rows={5} onChange={(e) => set(k, e.target.value)} placeholder="Workloads, timelines, objectives, and anything else we should know." />
          ) : (
            <input {...common} type={o.type ?? "text"} autoComplete={o.auto} onChange={(e) => set(k, e.target.value)} />
          )}
          <span aria-hidden className="cf-bar" />
        </div>
        <p id={`${id}-err`} data-on={err ? "1" : "0"} className="cf-err mt-2 text-[13px] text-signal">
          {err ?? ""}
        </p>
      </div>
    );
  };

  const sending = status === "sending";

  return (
    <section id="inquiry" ref={root} aria-labelledby="iq-title" className="relative scroll-mt-24 py-[14vh] md:py-[18vh]">
      <div className="mx-auto max-w-[1680px] px-5 md:px-10">
        <Head label="01 / Project inquiries" meta="Infrastructure · Consultation · Partnership" />
        <div className="mt-12 grid gap-14 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <p className="ind-fade font-mono text-[12px] text-signal">01</p>
            <h2 id="iq-title" className="mt-4 text-[clamp(2.6rem,5.6vw,6.6rem)] font-medium leading-[0.92] tracking-[-0.056em]">
              <MaskLines lines={["Tell us what", "you're building."]} cls="ind-line" />
            </h2>
            <p className="ind-fade mt-8 max-w-[44ch] text-[clamp(15px,1.15vw,18px)] leading-[1.55] text-ink/75">
              Share your infrastructure requirements, business objectives, and future ambitions. We welcome conversations with
              organizations exploring the next generation of advanced computing.
            </p>
            <figure className="iq-photo relative mt-12 hidden aspect-[4/3] w-[72%] overflow-hidden bg-ink-2 lg:block">
              <img src={photoSrc("rack", 900, 680)} alt={PHOTOS.rack.alt} loading="lazy" className="ind-photo h-full w-full object-cover" />
              <figcaption className="label absolute bottom-3 left-3 bg-paper px-2 py-1 text-[9.5px] text-ink">Illustrative</figcaption>
            </figure>
          </div>

          <div className="relative lg:col-span-6 lg:col-start-7">
            <span aria-hidden className="iq-vrule absolute -left-8 bottom-0 top-0 hidden w-px origin-top bg-line lg:block" />
            <form noValidate onSubmit={onSubmit} aria-labelledby="iq-title" className="cf-form grid gap-x-8 gap-y-5 md:grid-cols-2">
              <InquiryHoneypot />
              {field("name", "Full name", { required: true, auto: "name" })}
              {field("email", "Work email", { required: true, type: "email", auto: "email" })}
              {field("company", "Company name", { required: true, auto: "organization" })}
              {field("phone", "Phone number", { type: "tel", auto: "tel" })}
              {field("industry", "Industry", { options: INDUSTRIES })}
              {field("requirement", "Infrastructure requirement", { options: REQUIREMENTS })}
              {field("details", "Project details", { required: true, area: true, wide: true })}

              <div className="cf-item flex flex-col gap-5 pt-2 md:col-span-2 md:flex-row md:items-center md:justify-between">
                <p className="max-w-[36ch] text-[13.5px] leading-[1.5] text-mute">Your information will be used to respond to your inquiry.</p>
                <button
                  type="submit"
                  disabled={sending}
                  aria-busy={sending}
                  className="ind-focus group relative inline-flex h-14 items-center gap-4 self-start overflow-hidden rounded-full bg-ink pl-6 pr-2 text-[15px] font-medium text-paper disabled:cursor-wait disabled:opacity-70 md:self-auto"
                >
                  <span aria-hidden className="absolute inset-0 origin-left scale-x-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-x-100" />
                  <span className="roll relative whitespace-nowrap">
                    <span>{sending ? "Submitting…" : "Submit Project Inquiry"}</span>
                    <span aria-hidden>{sending ? "Submitting…" : "Submit Project Inquiry"}</span>
                  </span>
                  <span className="relative grid h-10 w-10 place-items-center rounded-full bg-signal text-ink transition-colors duration-500 group-hover:bg-ink group-hover:text-paper">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className={sending ? "animate-spin" : ""}>
                      {sending ? <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="20 12" /> : <path d="M1 7h12M7.5 1.5 13 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" />}
                    </svg>
                  </span>
                </button>
              </div>

              <div role="status" aria-live="polite" className="md:col-span-2">
                {status !== "idle" && status !== "sending" && (
                  <p className={`flex items-start gap-3 border-t pt-4 text-[14.5px] leading-[1.5] ${status === "sent" ? "border-ink/25 text-ink" : "border-signal text-ink/80"}`}>
                    <span aria-hidden className="mt-[7px] h-[6px] w-[6px] shrink-0 bg-signal" />
                    {MESSAGES[status]}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
