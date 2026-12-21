// Content for sections 04–08. Every claim below was checked on naturalbeautyskincare.ca on 2026-12-19:
// ritual steps → /pages/skincare-routine, story → /pages/about-us,
// gifting products / prices → product JSON, contact & policies → /pages/contact-us and the store footer.
import { PRODUCTS } from './products';

const SITE = 'https://naturalbeautyskincare.ca';
const p = (id: string) => PRODUCTS.find((x) => x.id === id)!;

export const RITUAL = [
  {
    word: 'Cleanse',
    cta: 'Shop the cleansing milk',
    product: p('milk'),
    img: '/img/c-milk.webp',
    tint: '#f3ece3',
    text: 'Morning and night, cleanse with warm water. Lather the face with the cleansing milk, then rinse very well using a soft cloth and plenty of water.',
  },
  {
    word: 'Tone',
    cta: 'Shop the rosewater',
    product: p('rosewater'),
    img: '/img/c-rosewater.webp',
    tint: '#f3dfe2',
    text: 'Skip harsh, alcohol-based toners that strip the skin. Mist with a floral water instead, to nourish and refresh.',
  },
  {
    word: 'Serum',
    cta: 'Shop the serum',
    product: p('serum'),
    img: '/img/c-serum.webp',
    tint: '#dcebe7',
    text: 'Apply while the skin is still damp from the facial mist. Hyaluronic acid helps retain moisture while carrying the Sacred Frankincense botanicals more deeply into the skin.',
  },
  {
    word: 'Hydrate',
    cta: 'Shop the face complex',
    product: p('complex'),
    img: '/img/c-complex.webp',
    tint: '#efe3cb',
    text: 'Morning or night, take five minutes to massage the Face Complex into the skin — then follow with step five.',
  },
  {
    word: 'Moisturize',
    cta: 'Shop the face therapy',
    product: p('therapy'),
    img: '/img/c-therapy.webp',
    tint: '#eed9da',
    text: 'For a clean, finished look, apply a few small pea-size amounts over the Face Complex and massage gently into the skin.',
  },
];

export const STORY = [
  {
    mark: '1994',
    title: 'Our roots',
    text: 'Nature’s Creations Aromatherapy opened in North Vancouver as a brick-and-mortar aromatherapy and wellness store — for nearly three decades a trusted destination for genuinely natural alternatives.',
    img: '/img/story-roses.webp',
    alt: 'Organic Rosewater Facial Mist with fresh roses',
  },
  {
    mark: '3 yrs',
    title: 'The founder',
    text: 'Suzanne Laurin-Seale found that the truly natural products she wanted simply didn’t exist. It took over three years to source premium botanical ingredients and develop the formulations at the core of the line.',
    img: '/img/story-ritual.webp',
    alt: 'Sacred Frankincense Hyaluronic Acid Serum and carton with frankincense resin',
  },
  {
    mark: '5',
    title: 'Our standards',
    text: 'Pure, ethical, organic, environmental and sustainable. That commitment has meant turning down franchising opportunities that would have compromised ingredients or process.',
    img: '/img/story-composition.webp',
    alt: 'Organic Rosewater cartons arranged with fresh roses',
  },
  {
    mark: '2012',
    title: 'Today',
    text: 'Manufactured under GMP standards in Gibsons, on BC’s Sunshine Coast, and carried by Whole Foods Canada since 2012. Thirty years on, research and refinement continue.',
    img: '/img/story-studio.webp',
    alt: 'Natural Beauty’s production studio in Gibsons, BC, with freshly filled jars',
  },
];

/** Suzanne in her store: the client's own photo, captioned "Meet the Founder & Formulator Suzanne Laurin-Seale" on
 *  naturalbeautyskincare.ca (home page, linking to /blogs/press/non-toxic-beauty-solutions-should-be-the-natural-choice). */
export const FOUNDER_PORTRAIT: string | null = '/img/suzanne.webp';

export const GIFT = {
  set: { name: 'Organic Rose Travel Set', price: '$69.99', href: `${SITE}/products/organic-rose-travel-set-natural-skincare-kit` },
  cards: { label: 'Gift cards from $50', href: `${SITE}/products/natural-beauty-skincare-gift-cards` },
  ideas: { label: 'Holiday gift ideas', href: `${SITE}/collections/eco-christmas-gifts-natural-handcrafted-ideas` },
  shipping: 'Free shipping over $100 in Western Canada and over $200 in Eastern Canada.',
};

export const CONTACT = {
  phone: '1-604-837-0833',
  address: ['Building B, 1491 Russell Road', 'Gibsons, BC V0N 1V2'],
  message: `${SITE}/pages/contact-us`,
  social: [
    { label: 'Facebook', href: 'https://www.facebook.com/naturescreationsaromatherapy' },
    { label: 'Instagram', href: 'https://www.instagram.com/naturescreationsaromatherapy/' },
  ],
  policies: [
    { label: 'Shipping & returns', href: `${SITE}/pages/shipping-and-returns` },
    { label: 'Privacy', href: `${SITE}/pages/privacy-matters` },
    { label: 'Terms of service', href: `${SITE}/policies/terms-of-service` },
    { label: 'Refund policy', href: `${SITE}/policies/refund-policy` },
    { label: 'Retail locations', href: `${SITE}/pages/products-also-available-here` },
  ],
};
