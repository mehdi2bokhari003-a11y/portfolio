import type { Metadata, Viewport } from "next";
import { Archivo_Black, Inter } from "next/font/google";
import "./admin.css";

/**
 * Admin of the BRUME demo: a separate site, linked from the shop's portfolio card.
 * DEMO MODE: data kept in the browser (lib/demos/brume/store.ts), shared with /demos/brume.
 */
export const metadata: Metadata = {
  title: "BRUME Admin — gestion de la boutique",
  description: "Démo : gestion du site, du stock, des commandes et de la caisse de la boutique fictive BRUME.",
  manifest: "/demos/brume-admin/manifest.webmanifest",
  icons: {
    icon: [
      // Real 32px file: without it, browsers prefer the portfolio's app/favicon.ico
      { url: "/demos/brume-admin/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/demos/brume-admin/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/demos/brume-admin/icon-192.png",
  },
  appleWebApp: { capable: true, title: "BRUME Admin", statusBarStyle: "black" },
};
export const viewport: Viewport = { themeColor: "#111111" };

const display = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-ad", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-ad", display: "swap" });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${sans.variable} min-h-svh bg-ad-bg font-ad-sans text-ad-ink`}>{children}</div>;
}
