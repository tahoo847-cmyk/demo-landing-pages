// Names, sizes, prices and URLs checked against each product's Shopify JSON on naturalbeautyskincare.ca (2026-12-19).
export type Product = {
  id: string;
  name: string;
  line: string;
  copy: string;
  price: string;
  href: string;
  img: string;
  alt: string;
};

const SITE = 'https://naturalbeautyskincare.ca';

export const PRODUCTS: Product[] = [
  {
    id: 'serum',
    name: 'Sacred Frankincense Hyaluronic Acid Serum',
    line: 'Hydrate & Rejuvenate',
    copy: 'A 99% natural, vegan serum pairing Sacred Frankincense with plant-derived hydration for aging, dry and sensitive skin.',
    price: '$49.99 · 30 ml',
    href: `${SITE}/products/organic-sacred-frankincense-hyaluronic-acid-serum`,
    img: '/img/c-serum.webp',
    alt: 'Organic Sacred Frankincense Hyaluronic Acid Serum, 30 ml, with its carton',
  },
  {
    id: 'therapy',
    name: 'Aroma GLOW Face Therapy',
    line: 'Rose Otto & Vitamin C',
    copy: 'A Rose Otto day and night cream with Vitamin C, made for dry, sensitive and rosacea-prone skin.',
    price: 'From $39.99 · 60 ml',
    href: `${SITE}/products/face-therapy-dry`,
    img: '/img/c-therapy.webp',
    alt: 'Aroma GLOW Face Therapy in a cobalt glass pump bottle',
  },
  {
    id: 'complex',
    name: 'Aroma GLOW Face Complex',
    line: 'Rose & Jasmine pre-moisturizer',
    copy: 'A botanical pre-moisturizer oil with jojoba and rosehip oils, for dry, sensitive and rosacea-prone skin.',
    price: 'From $59.99 · 30 ml',
    href: `${SITE}/products/aroma-face-complex`,
    img: '/img/c-complex.webp',
    alt: 'Aroma GLOW Face Complex dropper bottle with its carton',
  },
  {
    id: 'rosewater',
    name: 'Organic Rosewater Facial Mist',
    line: 'Calm · Soothe · Hydrate',
    copy: 'A hydrating facial mist with Rose Otto and colloidal silver to calm, soothe and refresh through the day.',
    price: 'From $10.99',
    href: `${SITE}/products/organic-rosewater`,
    img: '/img/c-rosewater.webp',
    alt: 'Organic Rosewater Facial Mist with its carton',
  },
  {
    id: 'milk',
    name: 'Rose Geranium Cleansing Milk',
    line: 'Cleanse · Hydrate · Soothe',
    copy: 'A gentle botanical cleanser for normal, dry, sensitive and rosacea-prone skin that melts away makeup and impurities.',
    price: 'From $32.99 · 120 ml',
    href: `${SITE}/products/rose-geranium-cleansing-milk`,
    img: '/img/c-milk.webp',
    alt: 'Rose Geranium Cleansing Milk, 120 ml, with its carton',
  },
];

export const LINKS = {
  home: `${SITE}/`,
  shopAll: `${SITE}/collections/all`,
  bestSellers: `${SITE}/collections/ageless-rose-skincare-collection-botanical-beauty`,
  about: `${SITE}/pages/about-us`,
  serum: PRODUCTS[0].href,
};
