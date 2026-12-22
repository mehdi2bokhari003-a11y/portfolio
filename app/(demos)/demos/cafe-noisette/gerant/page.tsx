import type { Metadata } from "next";
import { Manager } from "@/components/demos/cafe-noisette/Manager";
import { DICTS } from "@/lib/demos/cafe-noisette/i18n";

export const metadata: Metadata = { title: DICTS.fr.meta.manager };

export default function Page() {
  return <Manager />;
}
