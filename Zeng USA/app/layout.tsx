import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Zeng USA — AI Data Center & Advanced Computing Infrastructure",
  description:
    "Zeng USA develops scalable AI data center and advanced computing infrastructure — compute, power, cooling and networking — across the United States.",
};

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
