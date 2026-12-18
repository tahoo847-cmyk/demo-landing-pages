import type { Metadata } from "next";
import "swiper/css"; import "swiper/css/pagination"; import "swiper/css/effect-fade"; import "swiper/css/navigation";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: { default: `${site.name} Official Store`, template: `%s | ${site.name}` }, description: site.tagline };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body><CartProvider><Header /><main className="pt-16">{children}</main><Footer /><CartDrawer /></CartProvider></body>
    </html>
  );
}
