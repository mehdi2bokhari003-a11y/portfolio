import type { Metadata, Viewport } from "next";
import { Collection } from "@/components/demos/brume/Collection";
import { DICTS } from "@/lib/demos/brume/i18n";

export const metadata: Metadata = { title: DICTS.fr.meta.collection, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#F3F3F1" };

export default function Page() {
  return <Collection />;
}
