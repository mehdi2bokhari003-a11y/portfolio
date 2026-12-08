import type { Metadata } from "next";
import { PhotoCredits } from "@/components/demos/PhotoCredits";
import { CREDITS } from "@/lib/demos/straitdrive/credits";

export const metadata: Metadata = {
  title: "Crédits photos — StraitDrive",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <PhotoCredits
      className="bg-sd-night font-sd-sans text-white"
      title="Crédits photos"
      intro="StraitDrive est une agence fictive (site de démonstration réalisé par BKR). Les photos des voitures sont indicatives : même modèle, parfois d'une autre génération ou d'une autre couleur. Toutes sont libres de droits, usage commercial autorisé ; les plaques d'immatriculation ont été floutées."
      credits={CREDITS}
      back={{ href: "/demos/straitdrive", label: "← Retour à StraitDrive" }}
    />
  );
}
