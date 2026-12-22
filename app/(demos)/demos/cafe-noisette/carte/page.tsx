import type { Metadata } from "next";
import { Menu } from "@/components/demos/cafe-noisette/Menu";
import { DICTS } from "@/lib/demos/cafe-noisette/i18n";
import { isCategory } from "@/lib/demos/cafe-noisette/menu";

export const metadata: Metadata = { title: DICTS.fr.meta.menu };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** ?cat= is read on the server, so the first paint shows the right tab. */
export default async function Page({ searchParams }: Props) {
  const cat = (await searchParams).cat;
  return <Menu initialCat={isCategory(cat) ? cat : null} />;
}
