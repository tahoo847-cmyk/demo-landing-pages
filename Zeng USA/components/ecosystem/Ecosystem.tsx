"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { revealHead } from "@/lib/anim";
import SectionHead from "@/components/ui/SectionHead";

type Segment = {
  title: string;
  kicker: string;
  role: string;
  desc: string;
  opportunity: string;
  companies: string[];
};

const SEGMENTS: Segment[] = [
  {
    title: "Hyperscalers",
    kicker: "Owners & operators",
    role: "Fund and own data center infrastructure",
    desc: "Build, own and operate large-scale data centers to support their cloud and technology infrastructure.",
    opportunity: "Direct client relationships",
    companies: ["Microsoft (Azure)", "Google (Google Cloud)", "Meta", "Amazon (AWS)", "Oracle (OCI)", "Apple", "Alibaba", "Tencent", "ByteDance"],
  },
  {
    title: "AI Companies",
    kicker: "Demand drivers",
    role: "Drive demand for AI infrastructure",
    desc: "Require significant capacity for AI development, GPU infrastructure and cloud computing.",
    opportunity: "Technical workforce supply",
    companies: ["NVIDIA", "OpenAI", "Anthropic", "xAI", "CoreWeave", "Nebius", "Lambda", "Crusoe"],
  },
  {
    title: "Colocation Developers",
    kicker: "Developers & operators",
    role: "Develop and operate data centers",
    desc: "Develop facilities and lease capacity to hyperscalers, AI companies and enterprise customers.",
    opportunity: "Project-based staffing",
    companies: ["Equinix", "Digital Realty", "QTS Data Centers", "CyrusOne", "DataBank", "Vantage Data Centers", "STACK Infrastructure", "Aligned Data Centers", "Compass Datacenters"],
  },
  {
    title: "General Contractors",
    kicker: "Construction & delivery",
    role: "Manage and execute construction",
    desc: "Deliver the construction, development and execution of large-scale data center projects.",
    opportunity: "Skilled technician supply",
    companies: ["Turner Construction", "DPR Construction", "Rogers-O'Brien Construction"],
  },
  {
    title: "IT Services & Staffing",
    kicker: "Technical resources",
    role: "Supply technical professionals",
    desc: "Provide IT professionals, project support and staffing for data center construction and operations.",
    opportunity: "Staffing partnerships & subcontracting",
    companies: ["HCLTech", "Collabera", "Infosys", "Tata Consultancy Services", "Wipro", "Tech Mahindra", "Cognizant", "Accenture"],
  },
];

const OPPORTUNITIES = [
  "Supplying skilled technicians for data center construction projects.",
  "Providing technical manpower to general contractors.",
  "Partnering with IT staffing and service companies.",
  "Supporting colocation developers with project-based workforce requirements.",
  "Building relationships with hyperscalers and AI infrastructure companies.",
];

export default function Ecosystem() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      revealHead(root.current!);
      gsap.utils.toArray<HTMLElement>(".eco-row, .eco-opp").forEach((el) =>
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 96%", end: "top 76%", scrub: 0.6 },
          }
        )
      );
    },
    { scope: root }
  );

  return (
    <section id="ecosystem" ref={root} aria-labelledby="ecosystem-title" className="relative py-[12vh] md:py-[14vh]">
      <SectionHead
        id="ecosystem-title"
        label="Across the supply chain"
        index="06 / Ecosystem"
        lines={["One Workforce Partner,", "Every Layer of the Build."]}
        accent="Build."
        description="The data center industry runs through several layers — each one an opportunity for ZenG to supply the skilled technical people projects depend on."
      />

      <div className="mx-auto mt-12 max-w-[1680px] px-5 md:mt-16 md:px-10">
        {/* Column header (desktop) */}
        <div className="label hidden grid-cols-12 gap-6 border-b border-line pb-3 text-[10px] text-mute lg:grid">
          <span className="col-span-1">Layer</span>
          <span className="col-span-4">Segment</span>
          <span className="col-span-3">Role</span>
          <span className="col-span-3">Opportunity for ZenG</span>
        </div>

        <ul>
          {SEGMENTS.map((s, i) => {
            const on = open === i;
            return (
              <li key={s.title} className="eco-row border-b border-line">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`eco-${i}`}
                  onClick={() => setOpen(on ? -1 : i)}
                  className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2 py-5 text-left lg:grid-cols-12 lg:gap-6 lg:py-7"
                >
                  <span className="label text-mute lg:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                  <span className="lg:col-span-4">
                    <span className="block text-[clamp(1.4rem,2.4vw,2.4rem)] font-medium leading-[1.02] tracking-[-0.035em] transition-colors group-hover:text-signal">
                      {s.title}
                    </span>
                    <span className="label mt-1.5 block text-[10px] text-mute">{s.kicker}</span>
                  </span>
                  <span className="col-span-3 col-start-2 row-start-2 text-[15px] leading-snug text-ink/75 lg:col-span-3 lg:col-start-auto lg:row-start-auto">
                    {s.role}
                  </span>
                  <span className="col-span-3 col-start-2 row-start-3 flex items-center gap-2 text-[15px] font-medium leading-snug lg:col-span-3 lg:col-start-auto lg:row-start-auto">
                    <span aria-hidden className="h-[7px] w-[7px] shrink-0 bg-signal" />
                    {s.opportunity}
                  </span>
                  <span
                    aria-hidden
                    className={`relative col-start-3 row-start-1 grid h-9 w-9 place-items-center justify-self-end rounded-full transition-colors lg:col-span-1 lg:col-start-auto lg:row-start-auto ${
                      on ? "bg-signal" : "bg-ink/[0.06]"
                    }`}
                  >
                    <span className="absolute h-px w-3 bg-ink" />
                    <span className={`absolute h-3 w-px bg-ink transition-transform duration-500 ${on ? "scale-y-0" : ""}`} />
                  </span>
                </button>

                <div
                  id={`eco-${i}`}
                  className="grid transition-[grid-template-rows] duration-700 ease-out-expo"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-5 pb-7 lg:grid-cols-12 lg:gap-6">
                      <p className="max-w-[44ch] text-[15px] leading-[1.55] text-ink/75 lg:col-span-4 lg:col-start-2">{s.desc}</p>
                      <ul className="flex flex-wrap content-start gap-2 lg:col-span-6 lg:col-start-6">
                        {s.companies.map((c) => (
                          <li key={c} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[14px] tracking-[-0.01em]">
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="label mt-4 text-[10px] text-mute">
          Organizations named are representative of each segment — not endorsements or confirmed partnerships.
        </p>

        {/* ---------- Opportunity panel ---------- */}
        <div className="eco-opp fine-grid mt-14 overflow-hidden rounded-[6px] bg-ink-2 text-paper md:mt-20">
          <div className="grid gap-10 p-6 md:p-10 lg:grid-cols-12 lg:gap-6 lg:p-14">
            <div className="lg:col-span-5">
              <p className="label flex items-center gap-2.5 text-white/60">
                <span className="h-[7px] w-[7px] bg-signal" /> ZenG&apos;s opportunity
              </p>
              <h3 className="mt-6 max-w-[16ch] text-[clamp(1.9rem,3.4vw,3.4rem)] font-medium leading-[1] tracking-[-0.04em]">
                The technical workforce partner for data centers.
              </h3>
              <p className="mt-6 max-w-[42ch] text-[15px] leading-[1.55] text-white/70">
                Our target is to build relationships across the entire data center supply chain — with a primary focus on
                supplying skilled technical professionals to contractors, developers and staffing partners.
              </p>
            </div>
            <ol className="lg:col-span-6 lg:col-start-7">
              {OPPORTUNITIES.map((o, i) => (
                <li key={o} className="flex gap-5 border-t border-white/15 py-4 first:border-t-0 first:pt-0 md:py-5">
                  <span className="label pt-1 text-signal">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[clamp(16px,1.3vw,19px)] leading-[1.4] tracking-[-0.01em]">{o}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
