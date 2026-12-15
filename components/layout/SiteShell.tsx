/**
 * Everything around the portfolio's pages (fonts, menu, preloader, cursor, smooth scroll), shared
 * by its two root layouts: app/(site) in English and app/(fr) in French. Two root layouts so
 * that <html lang> is right in the server HTML; changing language is a full page load.
 */
import type { Metadata, Viewport } from "next";
import { Anton, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { Cursor } from "@/components/layout/Cursor";
import { Navbar } from "@/components/layout/Navbar";
import { PRELOADER_SCRIPT, Preloader } from "@/components/layout/Preloader";
import { LangProvider } from "@/components/providers/LangProvider";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import { type L, type Lang, paths } from "@/lib/lang";
import { MODE_SCRIPT } from "@/lib/mode-script";
import { siteUrl } from "@/lib/siteUrl";
import "@/app/globals.css";

// next/font: fonts are self-hosted at build time (no request to Google, no layout shift)
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false });

/** Canonical address of a page + its version in the other language (hreflang, for Google). */
export const alternates = (path: L, lang: Lang): Metadata["alternates"] => ({
  canonical: path[lang],
  languages: { en: path.en, fr: path.fr, "x-default": path.en },
});

export function siteMetadata(lang: Lang): Metadata {
  const { title, description } = site.seo[lang];
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    authors: [{ name: site.name }],
    alternates: alternates(paths.home, lang),
    openGraph: {
      type: "website",
      url: paths.home[lang],
      siteName: site.brand,
      title,
      description,
      locale: lang === "fr" ? "fr_MA" : "en_US",
      alternateLocale: [lang === "fr" ? "en_US" : "fr_MA"],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

// viewportFit "cover": env(safe-area-inset-*) values are available (floating WhatsApp button)
export const siteViewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark", viewportFit: "cover" };

export function SiteShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline scripts below add data-preloader / data-mode before React starts
    <html lang={lang} className={`${anton.variable} ${interTight.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- rendered by the root layouts */}
      <head>
        {/* Runs before the first paint: preloader only on the first visit of the session */}
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
        {/* Client or recruiter view (lib/mode.ts), before the first paint too */}
        <script dangerouslySetInnerHTML={{ __html: MODE_SCRIPT }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[200] rounded bg-cream px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center"
        >
          {ui[lang].skip}
        </a>
        <Preloader />
        <LangProvider lang={lang}>
          <SmoothScroll>
            <Navbar />
            {children}
            <Cursor />
            <WhatsAppButton />
          </SmoothScroll>
        </LangProvider>
      </body>
    </html>
  );
}
