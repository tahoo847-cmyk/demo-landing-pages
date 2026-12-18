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
  themeColor: "#06070a",
};

// Hide intro elements before hydration only when JS runs and motion is allowed.
const motionFlag = `(function(){try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js-motion')}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body className="bg-ink font-sans text-bone antialiased">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
