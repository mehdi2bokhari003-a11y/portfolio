import type { Metadata } from "next";
import { Home } from "@/components/demos/maison-ambre/Home";
import { DICTS } from "@/lib/demos/maison-ambre/i18n";

export const metadata: Metadata = {
  title: DICTS.fr.meta.home,
  description: "Maison Ambre, restaurant de grillades fictif à Tanger : la carte digitale ouverte en scannant le QR code de la table, en français, anglais et arabe. Projet de démonstration.",
};

export default function Page() {
  return <Home />;
}
