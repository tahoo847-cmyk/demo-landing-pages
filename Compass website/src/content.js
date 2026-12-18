// All client-facing facts live here. Everything is taken from sales-compass-consulting.com
// (read 17 Dec 2026). Empty fields render as visible "pending" markers; never fill them with invented copy.

export const TESTIMONIALS = [
  { quote: 'Mathew helped StepFlix 3X the amount of inbound leads.', name: 'Liliana Barrera', org: 'StepFlix',
    flag: 'Excerpt as shown on the current site: confirm the full quote and permission to publish' },
  { quote: '', name: '', org: '', flag: 'Placeholder: approved testimonial needed' },
  { quote: '', name: '', org: '', flag: 'Placeholder: approved testimonial needed' }
];

export const CASES = [
  { title: 'A cruise charter contract', sector: 'Cruise', art: 'charter',
    figure: '$900K', figureLabel: 'cruise charter contract, Victory Cruise Lines',
    challenge: '', approach: '', outcome: '',
    caveat: 'Career achievement listed on Mathew’s site, not an SCC client engagement.' },
  { title: 'Taking electric vessels to market', sector: 'Marine mobility', art: 'pipeline',
    figure: '$27M', figureLabel: 'maritime sales pipeline, Navier',
    challenge: '', approach: 'First end-to-end go-to-market strategy and sales process, with a five-person sales team.', outcome: '',
    caveat: 'Role held as Head of Maritime Sales at Navier, as stated on Mathew’s site.' },
  { title: '30 days with SCC', sector: 'Luxury travel advisory', art: 'bookings',
    figure: '5 bookings', figureLabel: 'reported, with 7 leads tracked and 4 proposals sent',
    challenge: '', approach: '', outcome: '',
    caveat: 'As published on the site: bookings haven’t been independently tied to SCC.' }
];

export const PROGRAMS = [
  { name: 'Client Acquisition Accelerator', audience: 'Newer and veteran independent travel advisors and solo owners',
    prices: { 30: 1959, 60: 3659, 90: 4559 }, objective: 'Attract better clients and turn more leads into bookings.' },
  { name: 'Luxury Business Growth Advisory', audience: 'Agency and business owners with a team',
    prices: { 30: 2579, 60: 4759, 90: 5459 }, objective: '' },
  { name: 'Group Travel Sales Accelerator', audience: '',
    price: '$2,500', priceNote: 'Private, from', objective: '' },
  { name: 'Luxury Travel Sales Academy', audience: 'Host agencies and sales teams, virtual or in person',
    price: '$5,000', priceNote: 'Corporate, from', objective: '' },
  { name: 'US Sales & Distribution Representation', audience: 'Travel suppliers and premium operators',
    price: 'Custom', priceNote: 'Engagement', objective: '' },
  { name: 'Speaking & Workshops', audience: '',
    price: 'Enquire', priceNote: '', objective: '' }
];
