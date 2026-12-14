import { Archivo_Black, Instrument_Serif, Inter } from "next/font/google";
import { Shop } from "@/components/demos/brume/Shop";
import "./brume.css";

/**
 * BRUME demo: a fictional multi-brand streetwear shop in Tangier (portfolio project).
 * Shares its data with its admin, /demos/brume-admin (demo mode: kept in the browser).
 */

const logo = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-br", display: "swap" });

export default function BrumeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${logo.variable} ${serif.variable} ${sans.variable}`}>
      <Shop>{children}</Shop>
      {/* Logo as a faint watermark over the whole site (multiply: darkens a touch, never hides) */}
      <div aria-hidden="true" className="mg-watermark pointer-events-none fixed inset-0 z-20 bg-[url(/demos/brume/brand/brume-logo.webp)] bg-center bg-no-repeat mix-blend-multiply" />
    </div>
  );
}
