import type { Metadata } from "next";
import { Manager } from "@/components/demos/maison-ambre/Manager";
import { DICTS } from "@/lib/demos/maison-ambre/i18n";

export const metadata: Metadata = { title: DICTS.fr.meta.manager };

export default function Page() {
  return <Manager />;
}
