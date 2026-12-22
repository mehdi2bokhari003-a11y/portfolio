import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DishPage } from "@/components/demos/maison-ambre/DishPage";
import { DISHES, dishBySlug } from "@/lib/demos/maison-ambre/menu";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export function generateStaticParams() {
  return DISHES.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = dishBySlug((await params).slug);
  return { title: d ? `${d.name.fr} — Maison Ambre` : "Maison Ambre" };
}

export default async function Page({ params, searchParams }: Props) {
  const d = dishBySlug((await params).slug);
  if (!d) notFound();
  return <DishPage slug={d.slug} fromGrid={(await searchParams).vue === "grille"} />;
}
