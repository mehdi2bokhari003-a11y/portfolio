import type { Metadata, Viewport } from "next";
import { Fitting } from "@/components/demos/magasin/Fitting";
import { T } from "@/lib/demos/magasin/i18n";

export const metadata: Metadata = { title: T.meta.fitting, robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#F3F3F1" };

export default function Page() {
  return <Fitting />;
}
