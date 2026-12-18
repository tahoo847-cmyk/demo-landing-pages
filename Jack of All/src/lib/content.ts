/** Single source for destinations, so Phase 2 can swap external links for in-page anchors. */
const SITE = 'https://jackofallai.co.uk'

/** Verified destinations, taken from jackofallai.co.uk. */
export const LINKS = {
  book: 'https://calendar.app.google/8rfHny51u8me9aps9',
  email: 'mailto:info@jackofallai.co.uk',
  emailLabel: 'info@jackofallai.co.uk',
  linkedinJack: 'https://www.linkedin.com/in/jackofallai',
  linkedinCompany: 'https://www.linkedin.com/company/jackofallai',
  privacy: `${SITE}/privacy`,
}

export type NavItem = { label: string; href: string; external?: boolean }

export const NAV: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'AI Ecosystem', href: '#ecosystem' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'Contact', href: '#contact' },
]

export const ECOSYSTEM = [
  {
    id: 'infrastructure',
    image2: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=900&q=70',
    alt2: 'Server cabling inside a rack',
    image: 'https://images.unsplash.com/photo-1580106815433-a5b1d1d53d85?auto=format&fit=crop&w=1400&q=75',
    fig: 'Compute fabric',
    alt: 'Rows of server racks in a data centre aisle',
    title: 'AI Infrastructure',
    kicker: 'Neoclouds & data centre operators',
    lead: 'Turn infrastructure capacity into commercial value.',
    body: 'Technical understanding, infrastructure economics and commercial strategy for the organisations developing, operating and commercialising AI compute.',
    tags: ['GPU compute strategy', 'Infrastructure economics & TCO', 'Capacity utilisation'],
  },
  {
    id: 'vendors',
    image2: 'https://images.unsplash.com/photo-1587845323226-bad89242c735?auto=format&fit=crop&w=900&q=70',
    alt2: 'A silicon wafer of processor dies',
    image: 'https://images.unsplash.com/photo-1697577418970-95d99b5a55cf?auto=format&fit=crop&w=1400&q=75',
    fig: 'Route to market',
    alt: 'Close-up of an AI processor on a circuit board',
    title: 'AI Technology Vendors',
    kicker: 'Hardware, software, platforms & ISVs',
    lead: 'Turn technical differentiation into market advantage.',
    body: 'Establishing commercially effective routes to market for hardware manufacturers, software vendors, AI platforms and independent software vendors.',
    tags: ['Product positioning', 'Channel & ecosystem development', 'Strategic alliances'],
  },
  {
    id: 'startups',
    image2: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=900&q=70',
    alt2: 'An open-plan startup office',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=75',
    fig: 'Commercial trajectory',
    alt: 'A startup team working together on laptops',
    title: 'AI Startups',
    kicker: 'Founders & leadership teams',
    lead: 'Build the business behind the technology.',
    body: 'Translating technical innovation into commercially viable, differentiated and scalable businesses — from product-market fit to sustainable growth.',
    tags: ['Product-market fit', 'Pricing & monetisation', 'Go-to-market strategy'],
  },
  {
    id: 'enterprise',
    image2: 'https://images.unsplash.com/photo-1606836591695-4d58a73eba1e?auto=format&fit=crop&w=900&q=70',
    alt2: 'A glass-walled corporate meeting room',
    image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=75',
    fig: 'Adoption map',
    alt: 'Executives meeting in a modern boardroom',
    title: 'Enterprise AI Adoption',
    kicker: 'Executive & technical stakeholders',
    lead: 'Make AI deployment technically and economically efficient.',
    body: 'Aligning infrastructure, architecture and deployment models with commercial objectives — supported by executive workshops that build shared understanding.',
    tags: ['AI deployment & optimisation', 'Executive workshops', 'Strategic alignment'],
  },
] as const

const img = (id: string, w = 1400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`

/** Advisory practices — names and descriptions as published on jackofallai.co.uk/advisory. */
export const EXPERTISE = [
  {
    name: 'AI Strategy & Roadmapping',
    category: 'Strategy',
    body: 'Define where AI businesses should compete, how they differentiate and what they need to execute.',
    points: ['Product-market fit', 'Commercial positioning', 'Go-to-market strategy'],
    accent: '#2f6bff',
    image: img('1532622785990-d2c36a76f5a6'),
    alt: 'Strategy sketched on a whiteboard',
  },
  {
    name: 'AI Infrastructure & Economics',
    category: 'Infrastructure',
    body: 'Align infrastructure investment, technical architecture and deployment models with commercial objectives.',
    points: ['GPU compute strategy', 'Infrastructure economics & TCO', 'Capacity utilisation'],
    accent: '#5b3df5',
    image: img('1782094673136-5198a372980c'),
    alt: 'Rows of illuminated compute hardware',
  },
  {
    name: 'Commercial & Ecosystem Strategy',
    category: 'Ecosystem',
    body: 'Build commercially productive relationships across the AI supply chain.',
    points: ['Channel & ecosystem development', 'Strategic alliances', 'Commercial partnerships'],
    accent: '#0b8f86',
    image: img('1597733336794-12d05021d510'),
    alt: 'Strands of blue fibre-optic light',
  },
  {
    name: 'AI Deployment & Optimisation',
    category: 'Adoption',
    body: 'Improve the technical and economic efficiency of AI deployment.',
    points: ['Infrastructure deployment strategy', 'Workload positioning & optimisation', 'Executive workshops'],
    accent: '#d9541e',
    image: img('1683322499436-f4383dd59f5a'),
    alt: 'Network cabling running into server equipment',
  },
]

/** Who Jack advises — audiences, not a client list. */
export const AUDIENCES = [
  {
    title: 'AI Startups',
    body: 'Translating technical innovation into commercially viable, differentiated and scalable businesses.',
    who: 'Founders, CEOs, CTOs & commercial leaders',
    image: img('1596496181871-9681eacf9764'),
    alt: 'A founder mapping ideas on a whiteboard',
  },
  {
    title: 'Technology Vendors',
    body: 'Establishing commercially effective routes to market for hardware, software, AI platforms and ISVs.',
    who: 'Executive, product & channel leaders',
    image: img('1591488320449-011701bb6704', 1000),
    alt: 'A graphics processing unit on a dark surface',
  },
  {
    title: 'AI Infrastructure Operators',
    body: 'Developing, operating and commercialising AI compute — from neoclouds to data centre operators.',
    who: 'CEOs, CTOs, CCOs & infrastructure leaders',
    image: img('1695668548342-c0c1ad479aee'),
    alt: 'Server racks with status lights in a data centre',
  },
  {
    title: 'Enterprise Organisations',
    body: 'Strategic alignment and informed decision-making for executive, commercial and technical stakeholders.',
    who: 'Executive leadership & technical stakeholders',
    image: img('1617761141732-d481912af1a9', 1000),
    alt: 'Looking up at a glass office tower',
  },
]

/** Proposed advisory stages (website messaging). */
export const PROCESS = [
  {
    title: 'Understand the Challenge',
    body: 'Start with the commercial reality — your market, your technology, your constraints, and where AI can genuinely create value.',
  },
  {
    title: 'Define the Direction',
    body: 'Turn complexity into clear priorities: positioning, infrastructure choices, partnerships and a roadmap the business can execute.',
  },
  {
    title: 'Turn Strategy Into Action',
    body: 'Support delivery through strategic advisory, project consultancy or fractional leadership — structured around your objectives.',
  },
]

/**
 * Client reviews. Leave fields empty until a testimonial is approved by the client;
 * empty entries render as clearly-marked placeholders, never as real quotes.
 */
export type Review = { quote?: string; name?: string; role?: string; company?: string }
export const REVIEWS: Review[] = [{}, {}, {}, {}]
