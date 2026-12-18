import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "lenis/dist/lenis.css";
import "./globals.css";


export const metadata = {
  title: "Mathew D’Adesky | SCC — Luxury Travel, Marine & Air Advisory",
  description: "Expert guidance across luxury travel, marine experiences and private aviation.",
  icons: { icon: "/assets/favicon.webp" }
};

// Set the first frame before paint. The timeout also uncovers the page if JS fails.
const firstFrame = `try {
  if (!location.hash && !sessionStorage.getItem('scc.entered') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('opening');
    sessionStorage.setItem('scc.entered', '1');
    window.sccCoverTimeout = setTimeout(() => document.documentElement.classList.remove('opening'), 8500);
  }
} catch {}`;

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{__html:firstFrame}} /></head>
    <body>{children}</body>
  </html>;
}
