import type { Viewport } from "next";
import { pageMetadata } from "@/app/site-metadata";
import localFont from "next/font/local";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const geist = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2", weight: "100 900", variable: "--font-geist", display: "swap" });
const geistMono = localFont({ src: "../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2", weight: "100 900", variable: "--font-geist-mono", display: "swap" });

export const metadata = pageMetadata("/", "ZenG USA — AI Data Center & Advanced Computing Infrastructure", "ZenG USA develops scalable AI data center and advanced computing infrastructure across the United States, spanning compute, power, cooling and networking.");

export const viewport: Viewport = {
  themeColor: "#ecece9",
};

// Hide intro elements before hydration only when JS runs and motion is allowed.
// Runs before paint: motion flag, and whether the loader plays (first visit per session, motion allowed).
const motionFlag = `(function(){try{var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches,seen=false;try{seen=sessionStorage.getItem('zeng-loaded')==='1'}catch(e){}if(!r)d.classList.add('js-motion');if(r||seen){d.classList.add('loader-skip');d.dataset.ready='1'}else{d.classList.add('loader-on')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
