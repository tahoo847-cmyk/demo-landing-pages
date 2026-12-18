// Client-facing facts for sections 04–06. Sourced from sales-compass-consulting.com (read 17 Dec 2026).
// Empty strings render as visible "pending" markers. Never replace them with invented copy.

export type Testimonial = { quote: string; name: string; org: string; note?: string };
export const testimonials: Testimonial[] = [
  { quote: "Mathew helped StepFlix 3X the amount of inbound leads.", name: "Liliana Barrera", org: "StepFlix",
    note: "Excerpt as shown on the current site. Confirm the full quote and permission to publish." },
  { quote: "", name: "", org: "", note: "Placeholder: approved client testimonial needed." },
  { quote: "", name: "", org: "", note: "Placeholder: approved client testimonial needed." }
];

export type CaseStudy = {
  title: string; sector: string; image: string; alt?: string; position?: string;
  figure: string; figureLabel: string;
  challenge: string; approach: string; solution: string; outcome: string;
  caveat: string;
};
export const caseStudies: CaseStudy[] = [
  { title: "A cruise charter contract", sector: "Cruise · Victory Cruise Lines", image: "/assets/coast.jpg", position: "62% 60%",
    figure: "$900K", figureLabel: "cruise charter contract",
    challenge: "", approach: "", solution: "", outcome: "",
    caveat: "Career achievement listed on Mathew’s site, not an SCC client engagement." },
  { title: "Taking electric vessels to market", sector: "Marine mobility · Navier", image: "/assets/mobility-dock.webp", alt: "Illustration: advisors reviewing plans beside an electric boat at a charging dock", position: "50% 42%",
    figure: "$27M", figureLabel: "maritime sales pipeline",
    challenge: "", approach: "First end-to-end go-to-market strategy and sales process, with a five-person sales team.", solution: "", outcome: "",
    caveat: "Role held as Head of Maritime Sales at Navier, as stated on Mathew’s site." },
  { title: "30 days with SCC", sector: "Luxury travel advisory", image: "/assets/mathew-panel.webp", alt: "Mathew D’Adesky seated on an industry panel", position: "50% 30%",
    figure: "5 bookings", figureLabel: "reported, with 7 leads tracked and 4 proposals sent",
    challenge: "", approach: "", solution: "", outcome: "",
    caveat: "As published on the site: bookings haven’t been independently tied to SCC." }
];

export type Program = {
  name: string; audience: string; objective: string; scope: string; deliverables: string; value: string;
  prices?: Record<30 | 60 | 90, number>; price?: string; priceNote?: string;
};
export const programs: Program[] = [
  { name: "Client Acquisition Accelerator", audience: "Newer and veteran independent travel advisors and solo owners",
    objective: "", scope: "", deliverables: "", value: "", prices: { 30: 1959, 60: 3659, 90: 4559 } },
  { name: "Luxury Business Growth Advisory", audience: "Agency and business owners with a team",
    objective: "", scope: "", deliverables: "", value: "", prices: { 30: 2579, 60: 4759, 90: 5459 } },
  { name: "Group Travel Sales Accelerator", audience: "",
    objective: "", scope: "Private engagement available now. A small-group program is planned, launch date to be announced.", deliverables: "", value: "",
    price: "$2,500", priceNote: "Private, from" },
  { name: "Luxury Travel Sales Academy", audience: "Host agencies and sales teams",
    objective: "", scope: "Corporate sales education, virtual or in person.", deliverables: "", value: "",
    price: "$5,000", priceNote: "From" },
  { name: "US Sales & Distribution Representation", audience: "Travel suppliers and premium operators",
    objective: "", scope: "", deliverables: "", value: "", price: "Custom", priceNote: "Engagement" },
  { name: "Speaking & Workshops", audience: "",
    objective: "", scope: "", deliverables: "", value: "", price: "Enquire", priceNote: "" }
];

export const method = ["Positioning", "Client Acquisition", "Sales Conversion", "Revenue Optimization", "Client Retention", "Business Scalability"];

export const contact = {
  email: "salescompassconsulting@gmail.com",
  linkedin: "", // company page URL pending
  booking: ""   // scheduling link pending
};
