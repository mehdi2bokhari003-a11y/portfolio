import type { Metadata, Viewport } from "next";
import { Home } from "@/components/demos/brume/Home";
import { DICTS } from "@/lib/demos/brume/i18n";

export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: "BRUME, marque de streetwear fictive à Tanger : le portant est le menu. Site de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FAFAF8" };

export default function Page() {
  return <Home />;
}
