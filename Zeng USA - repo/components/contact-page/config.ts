import { CONTACT_INFO, phoneHref } from "@/lib/site-map";

export const CONTACT = {
  email: CONTACT_INFO.email,
  phone: CONTACT_INFO.phone,
  phoneHref: phoneHref(CONTACT_INFO.phone).replace("tel:", ""),
};

export const INDUSTRIES = [
  "Artificial Intelligence & Startups",
  "Technology Companies",
  "Large Enterprises",
  "Cloud Computing Providers",
  "Machine Learning Companies",
  "Research & Development",
  "Other",
];

export const REQUIREMENTS = [
  "AI Data Center Development",
  "GPU Computing Infrastructure",
  "High-Performance Computing",
  "AI & Machine Learning Infrastructure",
  "Power, Cooling & Networking",
  "Scalable Computing Infrastructure",
  "Strategic Partnership",
  "General Inquiry",
];
