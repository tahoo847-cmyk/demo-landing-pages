/**
 * Single source of truth for ZenG's page structure.
 * Feeds the navigation mega menu, footer, Services directory, related links and sitemap.
 */
export type PageLink = { href: string; label: string; blurb: string };
export type LinkGroup = { id: string; label: string; links: PageLink[] };

export const DC_GROUPS: LinkGroup[] = [
  {
    id: "deploy",
    label: "Deploy",
    links: [
      { href: "/data-center-deployment", label: "Data Center Deployment", blurb: "White space to live racks" },
      { href: "/rack-and-stack", label: "Rack & Stack", blurb: "Racks, rails, servers, labels" },
      { href: "/gpu-server-installation", label: "GPU & Server Installation", blurb: "Hardware and base software" },
      { href: "/logistics-material-handling", label: "Logistics & Material Handling", blurb: "Dock to rack position" },
    ],
  },
  {
    id: "connect",
    label: "Connect",
    links: [
      { href: "/structured-cabling", label: "Structured Cabling", blurb: "Copper systems and pathways" },
      { href: "/fiber-optic-cabling", label: "Fiber Optic Cabling", blurb: "Single-mode, multimode, MPO" },
      { href: "/telecom-private-networks", label: "Telecom, LAN & Private Networks", blurb: "Sites, campuses, private 5G" },
      { href: "/testing-certification", label: "Testing & Certification", blurb: "OLTS, OTDR, inspection" },
    ],
  },
  {
    id: "support",
    label: "Support",
    links: [
      { href: "/remote-hands-support", label: "Remote Hands & Support", blurb: "IMAC, break/fix, checks" },
      { href: "/data-center-migration", label: "Migration & Refresh", blurb: "Move, refresh, retire" },
      { href: "/certified-crews", label: "Workforce & Certified Crews", blurb: "Level I, II and III teams" },
      { href: "/services", label: "All Services", blurb: "Everything we deliver" },
    ],
  },
];

export const AI_GROUP: LinkGroup = {
  id: "ai",
  label: "AI Solutions",
  links: [
    { href: "/ai-solutions", label: "Artificial Intelligence", blurb: "One practice, one roadmap" },
    { href: "/rag-chatbots", label: "RAG Bots & Chatbots", blurb: "Answers from your documents" },
    { href: "/ai-agents-llms", label: "AI Agents & LLMs", blurb: "Work done, with approval" },
    { href: "/mvp-development", label: "MVP Development", blurb: "Idea to working product" },
    { href: "/ai-data-analytics", label: "Data, Analytics & Cloud", blurb: "Clean data for AI" },
    { href: "/cyber-security", label: "Cyber Security", blurb: "Protect sites and systems" },
  ],
};

export const COMPANY_GROUP: LinkGroup = {
  id: "company",
  label: "Company",
  links: [
    { href: "/about", label: "About ZenG", blurb: "Who we are" },
    { href: "/infrastructure", label: "Infrastructure", blurb: "The architecture of intelligence" },
    { href: "/our-approach", label: "Our Approach", blurb: "How we plan infrastructure" },
    { href: "/how-we-work", label: "How We Work", blurb: "Process, quality, models" },
    { href: "/learning-path", label: "Learning Path", blurb: "Technician and AI tracks" },
    { href: "/job-roles", label: "Careers & Job Roles", blurb: "Roles we recruit for" },
    { href: "/industries", label: "Industries", blurb: "Who we serve" },
    { href: "/ecosystem", label: "Ecosystem", blurb: "Where ZenG fits in data centers" },
    { href: "/contact", label: "Contact", blurb: "Talk to an expert" },
  ],
};

/** Every service page (Data Center + AI), excluding the directory itself. */
export const SERVICE_LINKS: PageLink[] = [
  ...DC_GROUPS.flatMap((g) => g.links).filter((l) => l.href !== "/services"),
  ...AI_GROUP.links,
];

export const findLink = (href: string): PageLink => {
  const all = [...DC_GROUPS.flatMap((g) => g.links), ...AI_GROUP.links, ...COMPANY_GROUP.links];
  const hit = all.find((l) => l.href === href);
  if (!hit) throw new Error(`Unknown page link: ${href}`);
  return hit;
};

/** Public contact details, as published on zengenie.ai. Env vars may override them. */
export const CONTACT_INFO = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "(469) 702-1096",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@zengenie.ai",
  address: ["6475 Preston Road, Suite 101A", "Frisco, TX 75034"],
};
export const phoneHref = (p: string) => `tel:+1${p.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")}`;
