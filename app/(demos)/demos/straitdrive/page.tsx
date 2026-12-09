import type { Metadata, Viewport } from "next";
import { StraitDrive } from "@/components/demos/straitdrive/StraitDrive";
import { DICTS } from "@/lib/demos/straitdrive/i18n";
import { SKY_CSS, SKY_SCRIPT } from "@/lib/demos/straitdrive/themes";

export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: "StraitDrive, agence de location de voitures fictive à Tanger : la corniche, un ciel qui suit l'heure, les voitures comme menu. Site de démonstration.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FFF8F0" };

export default function Page() {
  return (
    <>
      {/* Sky colours of the 4 moods, and the mood of the current hour in Tangier, set before the first paint */}
      <style dangerouslySetInnerHTML={{ __html: SKY_CSS }} />
      <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />
      <StraitDrive />
    </>
  );
}
