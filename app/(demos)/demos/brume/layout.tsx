import { Archivo_Black, Instrument_Serif, Inter } from "next/font/google";
import { Shop } from "@/components/demos/brume/Shop";
import "./brume.css";

// Fonts for this demo only: Archivo Black (logo, giant footer wordmark), Instrument Serif (titles, product names), Inter (UI)
const logo = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-black", display: "swap" });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-br", display: "swap" });

export default function BrumeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${logo.variable} ${serif.variable} ${sans.variable}`}>
      {/* Shop: language, bag (localStorage) and bag drawer, shared by home, product pages and collection */}
      <Shop>{children}</Shop>
    </div>
  );
}
