import type { Metadata, Viewport } from "next";
import { StraitDrive } from "@/components/demos/straitdrive/StraitDrive";
import { DICTS } from "@/lib/demos/straitdrive/i18n";

export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: "StraitDrive, agence de location de voitures fictive à Tanger : recherche, catégories, réservation sur WhatsApp. Site de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FFF8F0" };

export default function Page() {
  return (
    <StraitDrive />
  );
}
