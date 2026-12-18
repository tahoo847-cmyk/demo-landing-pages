"use client";

import { useId, useRef, useState } from "react";

import { sendInquiry } from "@/lib/inquiry-client";
import { CONTACT_INFO } from "@/lib/site-map";
import InquiryHoneypot from "@/components/ui/InquiryHoneypot";

type Fields = { name: string; company: string; email: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const FREE_MAIL = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "icloud.com", "aol.com", "proton.me", "protonmail.com", "gmx.com", "mail.com"];

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your full name.";
  if (f.company.trim().length < 2) e.company = "Please enter your company name.";
  const email = f.email.trim();
  if (!email) e.email = "Please enter your business email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Please enter a valid email address.";
  else if (FREE_MAIL.includes(email.split("@")[1].toLowerCase())) e.email = "Please use your business email address.";
  if (f.message.trim().length < 20) e.message = "Please describe your requirements (at least 20 characters).";
  return e;
}

const LABELS: Record<keyof Fields, string> = {
  name: "Full Name",
  company: "Company Name",
  email: "Business Email",
  message: "Project Requirements",
};

export default function ContactForm() {
  const uid = useId();
  const [f, setF] = useState<Fields>({ name: "", company: "", email: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error" | "unconfigured">("idle");
  const pending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...f, [k]: e.target.value };
    setF(next);
    if (touched[k]) setErrors(validate(next));
    if (status !== "idle" && status !== "sending") setStatus("idle");
  };
  const blur = (k: keyof Fields) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(f));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending.current) return;
    const errs = validate(f);
    setErrors(errs);
    setTouched({ name: true, company: true, email: true, message: true });
    const first = (Object.keys(LABELS) as (keyof Fields)[]).find((k) => errs[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      setStatus("idle");
      return;
    }
    pending.current = true;
    setStatus("sending");
    const { message, ...fields } = f;
    const result = await sendInquiry({ ...fields, details: message }, e.currentTarget);
    pending.current = false;
    setStatus(result);
    if (result === "sent") {
      setF({ name: "", company: "", email: "", message: "" });
      setErrors({});
      setTouched({});
    }
  };

  const field = (k: keyof Fields, type: "text" | "email" | "textarea", autoComplete: string) => {
    const id = `${uid}-${k}`;
    const err = touched[k] ? errors[k] : undefined;
    const base =
      "w-full rounded-[4px] border bg-white/[0.04] px-4 text-[15px] text-paper placeholder:text-white/30 transition-colors focus:bg-white/[0.07] focus:outline-none";
    const border = err ? "border-signal" : "border-white/15 hover:border-white/30 focus:border-white/60";
    return (
      <div className={k === "message" ? "sm:col-span-2" : ""}>
        <label htmlFor={id} className="label mb-2 block text-[10.5px] text-white/60">
          {LABELS[k]} <span aria-hidden className="text-signal">*</span>
        </label>
        {type === "textarea" ? (
          <textarea
            id={id}
            name={k}
            rows={5}
            required
            value={f[k]}
            onChange={set(k)}
            onBlur={blur(k)}
            aria-invalid={Boolean(err)}
            aria-describedby={err ? `${id}-err` : undefined}
            placeholder="Workloads, capacity needs, timelines, location preferences…"
            className={`${base} ${border} resize-y py-3 leading-[1.5]`}
          />
        ) : (
          <input
            id={id}
            name={k}
            type={type}
            required
            autoComplete={autoComplete}
            value={f[k]}
            onChange={set(k)}
            onBlur={blur(k)}
            aria-invalid={Boolean(err)}
            aria-describedby={err ? `${id}-err` : undefined}
            className={`${base} ${border} h-12`}
          />
        )}
        {err && (
          <p id={`${id}-err`} className="mt-2 text-[13px] text-signal-soft">
            {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form
      ref={formRef}
      id="inquiry"
      noValidate
      onSubmit={submit}
      aria-labelledby={`${uid}-title`}
      className="rounded-[8px] border border-white/10 bg-white/[0.03] p-5 md:p-8"
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <h3 id={`${uid}-title`} className="text-[20px] font-medium tracking-[-0.02em]">
          Project inquiry
        </h3>
      </div>
      <InquiryHoneypot />
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "text", "name")}
        {field("company", "text", "organization")}
        <div className="sm:col-span-2">{field("email", "email", "email")}</div>
        {field("message", "textarea", "off")}
      </div>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[34ch] text-[12.5px] leading-[1.5] text-white/45">
          All fields are required. ZenG uses the information you provide to respond to your inquiry.
        </p>
        <button
          type="submit"
          disabled={status === "sending"}
          aria-busy={status === "sending"}
          className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-paper px-6 text-[14px] font-medium text-ink"
        >
          <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
          <span className="relative">{status === "sending" ? "Submitting…" : "Send Inquiry"}</span>
        </button>
      </div>

      <div role="status" aria-live="polite">
        {(status === "sent" || status === "error" || status === "unconfigured") && (
          <p className="mt-6 rounded-[6px] border border-signal/50 bg-signal/10 p-4 text-[14px] leading-[1.5]">
            {status === "sent" && "Thank you. ZenG received your inquiry."}
            {status === "error" && "Your inquiry could not be submitted. Please try again."}
            {status === "unconfigured" && `Online inquiry submission is currently unavailable, so your details have not been sent. Please email ${CONTACT_INFO.email} or call ${CONTACT_INFO.phone}.`}
          </p>
        )}
      </div>
    </form>
  );
}
