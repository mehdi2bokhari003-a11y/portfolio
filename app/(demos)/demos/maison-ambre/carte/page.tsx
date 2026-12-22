import type { Metadata } from "next";
import { Menu } from "@/components/demos/maison-ambre/Menu";
import { DICTS } from "@/lib/demos/maison-ambre/i18n";
import { isCategory } from "@/lib/demos/maison-ambre/menu";

export const metadata: Metadata = { title: DICTS.fr.meta.menu };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** ?cat=, ?plat= and ?vue=grille are read on the server, so the first paint shows the right category and dish. */
export default async function Page({ searchParams }: Props) {
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : null);
  const cat = one(q.cat);
  const plat = one(q.plat);
  return <Menu initialCat={isCategory(cat) ? cat : null} initialDish={plat && /^[a-z-]{1,40}$/.test(plat) ? plat : null} initialView={one(q.vue) === "grille" ? "grille" : "plateau"} />;
}
