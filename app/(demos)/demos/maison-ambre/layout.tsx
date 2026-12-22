import type { Viewport } from "next";
import { DM_Serif_Display, Inter, Noto_Kufi_Arabic } from "next/font/google";
import { LangRoot } from "@/components/demos/maison-ambre/LangRoot";
import "./maison-ambre.css";

/**
 * Maison Ambre demo: the digital menu of a fictional ember-grill restaurant in Tangier.
 * The guest scans the QR code on the table and reads the menu (no ordering online).
 * French, English and Arabic (right to left); the language is kept from page to page.
 * Manager view: /demos/maison-ambre/gerant (demo mode: kept in the browser).
 */

const display = DM_Serif_Display({ weight: "400", subsets: ["latin"], variable: "--font-dm-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-ma", display: "swap" });
// Arabic is not the default language: no preload
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-kufi", display: "swap", preload: false });

export const viewport: Viewport = { themeColor: "#120D0A" };

export default function MaisonAmbreLayout({ children }: { children: React.ReactNode }) {
  return <LangRoot className={`${display.variable} ${sans.variable} ${kufi.variable}`}>{children}</LangRoot>;
}
