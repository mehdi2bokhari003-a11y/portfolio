/**
 * Root layout of the live demos (/demos/*): a separate root layout, so none of the portfolio's
 * chrome is here (no Lenis, custom cursor, preloader, navbar, floating WhatsApp, globals.css).
 * Each demo brings its own fonts and stylesheet in its own layout.
 * Navigating between the portfolio and a demo is a full page load (different root layouts).
 */
import type { Metadata } from "next";
import { siteUrl } from "@/lib/siteUrl";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Fictitious businesses: keep the demos out of search engines (also left out of the sitemap)
  robots: { index: false, follow: false },
};

/** ?attract=1 (portfolio card preview): flag the page before the first paint, so demo chrome can hide without a jump. */
const ATTRACT_SCRIPT = `if(/[?&]attract=1(&|$)/.test(location.search))document.documentElement.classList.add("demo-attract")`;

export default function DemosLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the script below may add a class before React starts
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ATTRACT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
