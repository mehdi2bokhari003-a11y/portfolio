import type { Metadata } from "next";
import { Archivo_Black, Instrument_Serif, Inter } from "next/font/google";
import { Shop } from "@/components/demos/magasin/Shop";
import "./magasin.css";

/**
 * PRIVATE proposal for a real shop (branch demo-magasin only): never linked from the portfolio,
 * noindex (here + X-Robots-Tag in next.config.ts), left out of the sitemap.
 */
export const metadata: Metadata = { robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } } };

const logo = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-br", display: "swap" });

export default function MagasinLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${logo.variable} ${serif.variable} ${sans.variable}`}>
      <Shop>{children}</Shop>
      {/* BMH logo as a faint watermark over the whole site (multiply: darkens a touch, never hides) */}
      <div aria-hidden="true" className="mg-watermark pointer-events-none fixed inset-0 z-20 bg-[url(/demos/magasin/brand/bmh-logo.webp)] bg-center bg-no-repeat mix-blend-multiply" />
    </div>
  );
}
