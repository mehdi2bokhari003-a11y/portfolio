import { MODE_SCRIPT } from "@/lib/mode-script";
import type { Metadata, Viewport } from "next";
import { Anton, Inter_Tight, JetBrains_Mono } from "next/font/google";
import { Cursor } from "@/components/layout/Cursor";
import { Navbar } from "@/components/layout/Navbar";
import { PRELOADER_SCRIPT, Preloader } from "@/components/layout/Preloader";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { site } from "@/data/site";
import { siteUrl } from "@/lib/siteUrl";
import "../globals.css";

// next/font: fonts are self-hosted at build time (no request to Google, no layout shift)
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: site.seo.title,
  description: site.seo.description,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.brand,
    title: site.seo.title,
    description: site.seo.description,
    locale: "en_US",
    alternateLocale: ["fr_MA"],
  },
  twitter: { card: "summary_large_image", title: site.seo.title, description: site.seo.description },
};

// viewportFit "cover": env(safe-area-inset-*) values are available (floating WhatsApp button)
export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline scripts below add data-preloader / data-mode before React starts
    <html lang="en" className={`${anton.variable} ${interTight.variable} ${jetbrains.variable}`} suppressHydrationWarning>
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
          Skip to content
        </a>
        <Preloader />
        <SmoothScroll>
          <Navbar />
          {children}
          <Cursor />
          <WhatsAppButton />
        </SmoothScroll>
      </body>
    </html>
  );
}
