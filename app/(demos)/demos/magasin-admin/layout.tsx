import type { Metadata, Viewport } from "next";
import { Archivo_Black, Inter } from "next/font/google";
import "./admin.css";

/**
 * Admin of the private shop demo (branch demo-magasin only): a separate site, never linked from the
 * portfolio, noindex (here + X-Robots-Tag in next.config.ts), left out of the sitemap.
 * DEMO MODE: data kept in the browser (lib/demos/magasin/store.ts), shared with /demos/magasin.
 */
export const metadata: Metadata = {
  title: "BMH Admin",
  description: "Aperçu privé.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  manifest: "/demos/magasin-admin/manifest.webmanifest",
  icons: { icon: "/demos/magasin-admin/icon-192.png", apple: "/demos/magasin-admin/icon-192.png" },
  appleWebApp: { capable: true, title: "BMH Admin", statusBarStyle: "black" },
};
export const viewport: Viewport = { themeColor: "#111111" };

const display = Archivo_Black({ weight: "400", subsets: ["latin"], variable: "--font-archivo-ad", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter-ad", display: "swap" });

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${sans.variable} min-h-svh bg-ad-bg font-ad-sans text-ad-ink`}>{children}</div>;
}
