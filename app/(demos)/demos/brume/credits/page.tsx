import type { Metadata } from "next";
import { PhotoCredits } from "@/components/demos/PhotoCredits";
import { CREDITS } from "@/lib/demos/brume/credits";

export const metadata: Metadata = {
  title: "Crédits photos — BRUME",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <PhotoCredits
      className="bg-br-bg font-br-sans text-br-ink"
      title="Crédits photos"
      intro="BRUME est une marque fictive (site de démonstration réalisé par BKR). Les photos produits sont libres de droits, usage commercial autorisé, sans logo de marque ; elles ont été détourées et recolorées pour chaque coloris. Les autres vêtements sont des illustrations."
      credits={CREDITS}
      back={{ href: "/demos/brume", label: "← Retour à BRUME" }}
    />
  );
}
