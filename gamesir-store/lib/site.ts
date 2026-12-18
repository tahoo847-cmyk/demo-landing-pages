// All branding lives here — swap after client approval.
export const site = {
  name: "Velora Gaming",
  tagline: "Esports-grade controllers for every platform",
  announcement: ["Free shipping on orders over $49", "30-day hassle-free returns", "Sample store — placeholder content"],
  currency: "USD",
  sampleVideo: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  social: ["Facebook", "Instagram", "YouTube", "X", "TikTok", "Discord"],
};

export type NavItem = { label: string; href: string; mega?: { title: string; links: { label: string; href: string }[] }[]; featured?: string[] };
export const nav: NavItem[] = [
  { label: "Products", href: "/collections/all",
    mega: [
      { title: "Controllers", links: [
        { label: "Xbox Controllers", href: "/collections/xbox" }, { label: "PC Controllers", href: "/collections/pc" },
        { label: "Switch Controllers", href: "/collections/switch" }, { label: "Mobile Controllers", href: "/collections/mobile" } ] },
      { title: "Shop", links: [
        { label: "Limited Editions", href: "/collections/limited" }, { label: "New Arrivals", href: "/collections/all?sort=new" },
        { label: "Best Sellers", href: "/collections/all?sort=best" }, { label: "Accessories", href: "/collections/accessories" } ] },
    ], featured: ["g7-pro-sunset-blvd", "g7-pro-8k-pc"] },
  { label: "Resources", href: "/pages/faq",
    mega: [{ title: "Resources", links: [
      { label: "Software Download", href: "/pages/faq" }, { label: "Firmware Updates", href: "/pages/faq" },
      { label: "User Manuals", href: "/pages/faq" }, { label: "Compatibility", href: "/pages/faq" } ] }] },
  { label: "Support", href: "/pages/contact",
    mega: [{ title: "Help", links: [
      { label: "Contact Us", href: "/pages/contact" }, { label: "FAQ", href: "/pages/faq" },
      { label: "Shipping Policy", href: "/policies/shipping" }, { label: "Warranty", href: "/policies/warranty" } ] }] },
  { label: "Company", href: "/pages/about",
    mega: [{ title: "Company", links: [
      { label: "About Us", href: "/pages/about" }, { label: "Brand Ambassadors", href: "/pages/about" },
      { label: "Press", href: "/pages/about" }, { label: "Contact", href: "/pages/contact" } ] }] },
  { label: "Events", href: "/collections/limited" },
];

export const footerCols = [
  { title: "Products", links: [["Xbox", "/collections/xbox"], ["PC", "/collections/pc"], ["Switch", "/collections/switch"], ["Mobile", "/collections/mobile"], ["Accessories", "/collections/accessories"]] },
  { title: "Resources", links: [["Software", "/pages/faq"], ["Firmware", "/pages/faq"], ["Manuals", "/pages/faq"], ["Blog", "/pages/about"]] },
  { title: "Support", links: [["Contact Us", "/pages/contact"], ["FAQ", "/pages/faq"], ["Track Order", "/pages/contact"], ["Warranty", "/policies/warranty"]] },
  { title: "Company", links: [["About Us", "/pages/about"], ["Ambassadors", "/pages/about"], ["Privacy Policy", "/policies/privacy"], ["Terms of Service", "/policies/terms"]] },
] as const;
