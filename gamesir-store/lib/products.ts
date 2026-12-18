// Shopify-ready shape: map Storefront API products into this type later.
export type Variant = { id: string; name: string; swatch: string; body: string; accent: string; stick: string; image?: string; available: boolean };
export type Product = {
  handle: string; title: string; subtitle: string; price: number; compareAt?: number;
  badge?: "New" | "Sale" | "Limited" | "Best Seller"; collections: string[]; rating: number; reviews: number;
  createdAt: string; sales: number; gallery?: string[]; variants: Variant[]; features: string[]; description: string;
};

const v = (id: string, name: string, swatch: string, body: string, accent: string, stick: string, image?: string, available = true): Variant => ({ id, name, swatch, body, accent, stick, image, available });

export const products: Product[] = [
  { handle: "g7-pro-sunset-blvd", title: "G7 Pro Sunset BLVD Edition", subtitle: "Wireless controller for Xbox & PC", price: 99.99, compareAt: 119.99, badge: "New",
    collections: ["xbox", "pc", "limited"], rating: 4.9, reviews: 312, createdAt: "2026-11-20", sales: 820,
    variants: [v("sunset", "Sunset BLVD", "linear-gradient(135deg,#7b3fe4,#ff4fa3,#ffb02e)", "#9b4dff", "#ffb02e", "#2346d8", "/images/1.webp"), v("ocean", "Ocean Breeze", "linear-gradient(135deg,#ffb6e1,#2fd3c4)", "#f6b5da", "#2fd3c4", "#1aa399", "/images/1.webp")],
    features: ["TMR anti-drift sticks", "Hall effect triggers", "1000Hz wireless polling", "Charging dock included"],
    description: "Placeholder description. A tri-mode wireless controller with swappable faceplates and a charging dock. Replace with client copy." },
  { handle: "g7-pro-dragon", title: "G7 Pro Dragon Edition", subtitle: "Officially licensed collaboration", price: 129.99, badge: "Limited",
    collections: ["xbox", "pc", "limited"], rating: 4.8, reviews: 154, createdAt: "2026-10-02", sales: 640,
    variants: [v("silver", "Silver Dragon", "linear-gradient(135deg,#e5e7eb,#9ca3af)", "#d9dbe0", "#b3121c", "#8f0f16", "/images/2.webp")],
    features: ["Engraved faceplate", "Leather-finish dock", "TMR sticks", "Back paddles"],
    description: "Placeholder description for a licensed limited edition. Replace with client copy." },
  { handle: "g7-pro-8k-pc", title: "G7 Pro 8K PC", subtitle: "Esports-grade all-round PC controller", price: 89.99, badge: "Best Seller",
    collections: ["pc"], rating: 4.9, reviews: 1204, createdAt: "2026-08-15", sales: 2100,
    variants: [v("shadow", "Shadow Blade", "linear-gradient(135deg,#111,#e11d2a)", "#1a1a1a", "#e11d2a", "#222", "/images/3.webp"), v("white", "Frost White", "#f3f4f6", "#f3f4f6", "#e11d2a", "#ddd")],
    features: ["8000Hz wired polling", "Mag-res triggers", "Mouse-click buttons", "Software tuning"],
    description: "Placeholder description for a high-polling-rate PC controller. Replace with client copy." },
  { handle: "cyclone-2", title: "Cyclone 2 Multiplatform", subtitle: "Switch, PC, iOS & Android", price: 49.99, compareAt: 59.99, badge: "Sale",
    collections: ["switch", "pc", "mobile"], rating: 4.7, reviews: 2876, createdAt: "2026-03-10", sales: 5100,
    variants: [v("black", "Phantom Black", "#18181b", "#27272a", "#22d3ee", "#111"), v("white", "Pearl White", "#fafafa", "#f4f4f5", "#a855f7", "#e4e4e7"), v("blue", "Neon Blue", "#2563eb", "#3b82f6", "#facc15", "#1e3a8a", undefined, false)],
    features: ["Mag-res TMR sticks", "RGB lighting", "Microswitch buttons", "Tri-mode connectivity"],
    description: "Placeholder description for a multi-platform controller. Replace with client copy." },
  { handle: "nova-lite", title: "Nova Lite", subtitle: "Everyday wireless controller", price: 29.99,
    collections: ["switch", "pc", "mobile"], rating: 4.6, reviews: 4210, createdAt: "2026-01-12", sales: 7300,
    variants: [v("lime", "Lime Green", "#84cc16", "#a3e635", "#14532d", "#1f2937"), v("pink", "Sakura Pink", "#f9a8d4", "#fbcfe8", "#be185d", "#6b7280"), v("sky", "Sky Blue", "#7dd3fc", "#bae6fd", "#0369a1", "#374151")],
    features: ["Hall effect sticks", "Turbo function", "20-hour battery", "Lightweight 200g"],
    description: "Placeholder description for an entry-level controller. Replace with client copy." },
  { handle: "x2s-mobile", title: "X2s Mobile Controller", subtitle: "Type-C telescopic for Android & iPhone 15+", price: 59.99, badge: "New",
    collections: ["mobile"], rating: 4.8, reviews: 980, createdAt: "2026-11-01", sales: 1500,
    variants: [v("black", "Black", "#111", "#1f1f1f", "#ef4444", "#111"), v("white", "White", "#f5f5f5", "#f5f5f5", "#3b82f6", "#ddd")],
    features: ["Plug-and-play USB-C", "Hall effect sticks", "Pass-through charging", "Foldable design"],
    description: "Placeholder description for a telescopic mobile controller. Replace with client copy." },
  { handle: "kaleid-wired", title: "Kaleid Wired Controller", subtitle: "Transparent design for Xbox & PC", price: 44.99,
    collections: ["xbox", "pc"], rating: 4.7, reviews: 1630, createdAt: "2026-05-18", sales: 2600,
    variants: [v("flux", "Flux", "linear-gradient(135deg,#a78bfa,#38bdf8)", "#c4b5fd", "#38bdf8", "#4c1d95"), v("clear", "Clear", "#e5e7eb", "#e5e7eb", "#111", "#9ca3af")],
    features: ["Hall effect sticks", "RGB lighting", "Back buttons", "3m braided cable"],
    description: "Placeholder description for a wired transparent controller. Replace with client copy." },
  { handle: "charging-dock", title: "Magnetic Charging Dock", subtitle: "Universal dock for G7 series", price: 24.99,
    collections: ["accessories"], rating: 4.5, reviews: 410, createdAt: "2026-09-09", sales: 900,
    variants: [v("black", "Black", "#111", "#111", "#22d3ee", "#111")],
    features: ["Magnetic pogo pins", "LED status light", "USB-C input"], description: "Placeholder accessory description." },
  { handle: "faceplate-kit", title: "Swappable Faceplate Kit", subtitle: "Customize your G7 series", price: 19.99, badge: "New",
    collections: ["accessories"], rating: 4.6, reviews: 220, createdAt: "2026-11-15", sales: 300,
    variants: [v("neon", "Neon", "linear-gradient(135deg,#f0abfc,#22d3ee)", "#f0abfc", "#22d3ee", "#7c3aed"), v("carbon", "Carbon", "#3f3f46", "#3f3f46", "#f97316", "#18181b")],
    features: ["Tool-free swap", "UV-coated finish"], description: "Placeholder accessory description." },
];

export const collections: Record<string, { title: string; blurb: string }> = {
  all: { title: "All Products", blurb: "Every controller and accessory in one place." },
  xbox: { title: "Xbox Controllers", blurb: "Designed for Xbox Series X|S, Xbox One and Windows." },
  pc: { title: "PC Controllers", blurb: "High polling rate controllers built for competitive play." },
  switch: { title: "Switch Controllers", blurb: "Multiplatform controllers for Switch and beyond." },
  mobile: { title: "Mobile Controllers", blurb: "Turn your phone into a handheld console." },
  accessories: { title: "Accessories", blurb: "Docks, faceplates and more." },
  limited: { title: "Limited Editions", blurb: "Collaborations and special designs." },
};

export const getProduct = (h: string) => products.find((p) => p.handle === h);
export const inCollection = (c: string) => (c === "all" ? products : products.filter((p) => p.collections.includes(c)));
export const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

// Stock placeholder imagery (Unsplash) — replace with client product photography.
const S = (n: number) => `/images/stock/p${n}.jpg`;
const variantImgs: Record<string, string[]> = {
  "g7-pro-sunset-blvd": ["/images/1.webp", S(1)], "g7-pro-dragon": ["/images/2.webp"], "g7-pro-8k-pc": ["/images/3.webp", S(10)],
  "cyclone-2": [S(5), S(8), S(9)], "nova-lite": [S(11), S(12), S(2)], "x2s-mobile": [S(6), S(3)], "kaleid-wired": [S(7), S(10)],
  "charging-dock": [S(4)], "faceplate-kit": [S(14), S(11)],
};
const galleries: Record<string, string[]> = {
  "g7-pro-sunset-blvd": [S(7), S(1)], "g7-pro-dragon": [S(2), S(8)], "g7-pro-8k-pc": [S(4), S(13)], "cyclone-2": [S(13), S(14)],
  "nova-lite": [S(14), S(11)], "x2s-mobile": [S(3), S(6)], "kaleid-wired": [S(7), S(13)], "charging-dock": [S(13)], "faceplate-kit": [S(14)],
};
products.forEach((p) => { p.variants.forEach((v, i) => { v.image ??= variantImgs[p.handle]?.[i]; }); p.gallery = galleries[p.handle] ?? []; });
