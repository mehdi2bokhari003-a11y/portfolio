import type { Viewport } from "next";
import { Fraunces, Inter, Noto_Kufi_Arabic } from "next/font/google";
import { LangRoot } from "@/components/demos/cafe-noisette/LangRoot";
import "./cafe-noisette.css";

/**
 * Café Noisette demo: the digital menu of a fictional coffee shop in Tangier.
 * The guest scans the QR code on the table and reads the menu (no ordering at all).
 * French, English and Arabic (right to left); the language is kept from page to page.
 * Manager view: /demos/cafe-noisette/gerant (demo mode: kept in the browser).
 */

const display = Fraunces({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-fraunces", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "800"], variable: "--font-inter-cn", display: "swap" });
// Arabic is not the default language: no preload
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["400", "600", "800"], variable: "--font-kufi-cn", display: "swap", preload: false });

export const viewport: Viewport = { themeColor: "#F4ECE1" };

export default function CafeNoisetteLayout({ children }: { children: React.ReactNode }) {
  return <LangRoot className={`${display.variable} ${sans.variable} ${kufi.variable}`}>{children}</LangRoot>;
}
