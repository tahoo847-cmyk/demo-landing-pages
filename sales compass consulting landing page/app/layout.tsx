import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "lenis/dist/lenis.css";
import "./globals.css";


export const metadata = {
  title: "Mathew D’Adesky | SCC — Luxury Travel, Marine & Air Advisory",
  description: "Mathew D’Adesky, CTIE, founder of Sales Compass Consulting: private sales and growth advisory for luxury travel, and marine & air mobility advisory.",
  icons: { icon: "/assets/favicon.webp" }
};

// Set the first frame before paint. The timeout also uncovers the page if JS fails.
const firstFrame = `try {
  if ((!location.hash || location.hash === '#home') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('opening');
    window.sccCoverTimeout = setTimeout(() => document.documentElement.classList.remove('opening'), 8500);
  }
} catch {}`;

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:firstFrame}} /></head>
    <body>{children}</body>
  </html>;
}
