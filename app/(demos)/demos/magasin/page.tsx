import type { Metadata, Viewport } from "next";
import { Home } from "@/components/demos/magasin/Home";
import { T } from "@/lib/demos/magasin/i18n";

export const metadata: Metadata = { title: T.meta.title, description: "Aperçu privé.", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#FAFAF8" };

export default function Page() {
  return <Home />;
}
