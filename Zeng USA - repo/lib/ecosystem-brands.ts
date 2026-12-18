/** Companies across the data center ecosystem, as listed in the client brief. */

export type Segment = "Hyperscaler" | "AI company" | "Colocation" | "Contractor" | "IT & staffing";

export type EcoBrand = {
  name: string;
  segment: Segment;
  /** Logo file in /public. Omitted when no usable official artwork was available: a wordmark is set instead. */
  src?: string;
  /** Rendered logo width as a share of the card, tuned for equal optical weight. */
  w?: number;
  /** Cap on logo height as a share of the card, for tall or square marks. */
  h?: number;
};

const e = (f: string) => `/brands/eco/${f}`;

export const ECO_BRANDS: EcoBrand[] = [
  // Hyperscalers
  { name: "Microsoft", segment: "Hyperscaler", src: "/brands/microsoft.svg", w: 62 },
  { name: "Google", segment: "Hyperscaler", src: "/brands/google.svg", w: 50 },
  { name: "Meta", segment: "Hyperscaler", src: "/brands/meta.svg", w: 56 },
  { name: "Amazon Web Services", segment: "Hyperscaler", src: "/brands/aws.svg", w: 32 },
  { name: "Oracle", segment: "Hyperscaler", src: "/brands/oracle.svg", w: 62 },
  { name: "Apple", segment: "Hyperscaler", src: e("apple.svg"), h: 40 },
  { name: "Alibaba", segment: "Hyperscaler", src: e("alibaba.svg"), w: 60 },
  { name: "Tencent", segment: "Hyperscaler", src: e("tencent.svg"), w: 62 },
  { name: "ByteDance", segment: "Hyperscaler", src: e("bytedance.svg"), w: 62 },
  // AI companies
  { name: "NVIDIA", segment: "AI company", src: "/brands/nvidia.svg", w: 64 },
  { name: "OpenAI", segment: "AI company", src: e("openai.svg"), w: 56 },
  { name: "Anthropic", segment: "AI company", src: e("anthropic.svg"), w: 66 },
  { name: "xAI", segment: "AI company", src: e("xai.svg"), h: 40 },
  { name: "CoreWeave", segment: "AI company", src: e("coreweave.svg"), w: 64 },
  { name: "Nebius", segment: "AI company", src: e("nebius.svg"), w: 52 },
  { name: "Lambda", segment: "AI company", src: e("lambda.svg"), w: 56 },
  { name: "Crusoe", segment: "AI company", src: e("crusoe.svg"), w: 56 },
  // Colocation developers
  { name: "Equinix", segment: "Colocation", src: e("equinix.svg"), w: 54, h: 52 },
  { name: "Digital Realty", segment: "Colocation", src: e("digitalrealty.png"), w: 66 },
  { name: "QTS Data Centers", segment: "Colocation", src: e("qts.svg"), w: 48 },
  { name: "CyrusOne", segment: "Colocation", src: e("cyrusone.svg"), w: 64 },
  { name: "DataBank", segment: "Colocation", src: e("databank.svg"), w: 64 },
  { name: "Vantage Data Centers", segment: "Colocation" },
  { name: "STACK Infrastructure", segment: "Colocation", src: e("stack.webp"), w: 62 },
  { name: "Aligned Data Centers", segment: "Colocation" },
  { name: "Compass Datacenters", segment: "Colocation", src: e("compass.png"), w: 64 },
  // General contractors
  { name: "Turner Construction", segment: "Contractor", src: e("turner.svg"), w: 58 },
  { name: "DPR Construction", segment: "Contractor" },
  { name: "Rogers-O'Brien Construction", segment: "Contractor", src: e("rogersobrien.svg"), w: 44, h: 52 },
  // IT services & staffing
  { name: "HCLTech", segment: "IT & staffing", src: e("hcltech.svg"), w: 62 },
  { name: "Collabera", segment: "IT & staffing", src: e("collabera.svg"), w: 62 },
  { name: "Infosys", segment: "IT & staffing", src: e("infosys.svg"), w: 52 },
  { name: "Tata Consultancy Services", segment: "IT & staffing", src: e("tcs.svg"), w: 64 },
  { name: "Wipro", segment: "IT & staffing", src: e("wipro.svg"), w: 54 },
  { name: "Tech Mahindra", segment: "IT & staffing", src: e("techmahindra.svg"), w: 62 },
  { name: "Cognizant", segment: "IT & staffing", src: e("cognizant.svg"), w: 64 },
  { name: "Accenture", segment: "IT & staffing", src: e("accenture.svg"), w: 60 },
];
