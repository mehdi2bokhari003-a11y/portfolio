import type { Metadata, Viewport } from "next";
import { StraitDrive } from "@/components/demos/straitdrive/StraitDrive";
import { DICTS } from "@/lib/demos/straitdrive/i18n";

export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: "StraitDrive, agence de location de voitures fictive à Tanger : le parking est le menu. Site de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#061218" };

export default function Page() {
  return <StraitDrive />;
}
