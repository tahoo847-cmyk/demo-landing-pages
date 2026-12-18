"use client";
import { useState, FormEvent } from "react";
type Errs = Partial<Record<"name" | "email" | "topic" | "message", string>>;
export default function ContactForm() {
  const [errs, setErrs] = useState<Errs>({}); const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; const x: Errs = {};
    if (!f.name?.trim()) x.name = "Name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email || "")) x.email = "Enter a valid email.";
    if (!f.topic) x.topic = "Choose a topic.";
    if ((f.message || "").trim().length < 10) x.message = "Message must be at least 10 characters.";
    setErrs(x); if (!Object.keys(x).length) { setSent(true); e.currentTarget.reset(); }
  };
  const field = "mt-1 w-full rounded-xl border border-white/20 px-4 py-3 outline-none focus:border-ink";
  const Err = ({ k }: { k: keyof Errs }) => errs[k] ? <p className="mt-1 text-sm text-red-600">{errs[k]}</p> : null;
  if (sent) return <div className="rounded-2xl bg-mist p-8"><h3 className="text-xl font-bold">Message validated ✓</h3><p className="mt-2 text-zinc-400">Demo only — the form isn&apos;t connected to a backend yet.</p><button onClick={() => setSent(false)} className="btn-primary mt-6">Send another</button></div>;
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <label className="text-sm font-semibold">Name *<input name="name" className={field} /><Err k="name" /></label>
      <label className="text-sm font-semibold">Email *<input name="email" type="email" className={field} /><Err k="email" /></label>
      <label className="text-sm font-semibold">Order number<input name="order" className={field} /></label>
      <label className="text-sm font-semibold">Topic *<select name="topic" defaultValue="" className={field}><option value="" disabled>Select…</option><option>Order status</option><option>Product support</option><option>Returns & warranty</option><option>Partnerships</option></select><Err k="topic" /></label>
      <label className="text-sm font-semibold sm:col-span-2">Message *<textarea name="message" rows={6} className={field} /><Err k="message" /></label>
      <button className="btn-primary sm:col-span-2 sm:justify-self-start">Send message</button>
    </form>
  );
}
