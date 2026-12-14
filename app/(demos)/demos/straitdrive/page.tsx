import type { Metadata, Viewport } from "next";
import { StraitDrive } from "@/components/demos/straitdrive/StraitDrive";
import { DICTS } from "@/lib/demos/straitdrive/i18n";
import { SKY_CSS, SKY_SCRIPT } from "@/lib/demos/straitdrive/themes";

export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: "StraitDrive, agence de location de voitures fictive à Tanger : recherche, catégories, réservation sur WhatsApp. Site de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FFF8F0" };

export default function Page() {
  return (
    <>
      {/* Mood of the current hour in Tangier (picks the hero photo), set before the first paint */}
      <style dangerouslySetInnerHTML={{ __html: SKY_CSS }} />
      <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />
      <StraitDrive />
    </>
  );
}
