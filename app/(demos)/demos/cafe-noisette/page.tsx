import type { Metadata } from "next";
import { Home } from "@/components/demos/cafe-noisette/Home";
import { DICTS } from "@/lib/demos/cafe-noisette/i18n";

export const metadata: Metadata = {
  title: DICTS.fr.meta.home,
  description: "Café Noisette, café fictif à Tanger : la carte digitale ouverte en scannant le QR code de la table, en français, anglais et arabe. Projet de démonstration.",
};

export default function Page() {
  return <Home />;
}
