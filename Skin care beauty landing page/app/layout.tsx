import type { Metadata, Viewport } from 'next';
import { Familjen_Grotesk, Martian_Mono, Inter_Tight } from 'next/font/google';
import './globals.css';
import './chapters.css';

// All three are SIL Open Font License faces.
const display = Familjen_Grotesk({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-display', display: 'swap' });
const mono = Martian_Mono({ subsets: ['latin'], weight: ['400'], variable: '--f-mono', display: 'swap' });
const body = Inter_Tight({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-body', display: 'swap' });

export const metadata: Metadata = {
  title: 'Natural Beauty Skincare® — Made by nature to restore radiance',
  description: '100% natural, organic botanical skincare made in Canada since 1994. Discover the Sacred Frankincense Hyaluronic Acid Serum and the signature collection.',
};
export const viewport: Viewport = { themeColor: '#f8f2ea', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
