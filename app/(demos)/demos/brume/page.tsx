import type { Metadata, Viewport } from "next";
import { Home } from "@/components/demos/brume/Home";
import { T } from "@/lib/demos/brume/i18n";

export const metadata: Metadata = { title: T.meta.title, description: "Boutique streetwear fictive à Tanger : portant des best-sellers, cabine d'essayage, commande sur WhatsApp. Projet de démonstration." };
export const viewport: Viewport = { themeColor: "#FAFAF8" };

export default function Page() {
  return <Home />;
}
