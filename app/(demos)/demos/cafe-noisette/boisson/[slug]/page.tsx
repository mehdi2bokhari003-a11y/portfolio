import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemPage } from "@/components/demos/cafe-noisette/ItemPage";
import { ITEMS, itemBySlug } from "@/lib/demos/cafe-noisette/menu";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ITEMS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = itemBySlug((await params).slug);
  return { title: d ? `${d.name.fr} — Café Noisette` : "Café Noisette" };
}

export default async function Page({ params }: Props) {
  const d = itemBySlug((await params).slug);
  if (!d) notFound();
  return <ItemPage slug={d.slug} />;
}
