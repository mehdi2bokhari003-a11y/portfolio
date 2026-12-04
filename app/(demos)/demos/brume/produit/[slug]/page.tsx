import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/demos/brume/ProductPage";
import { displayName, PRODUCTS, productBySlug } from "@/lib/demos/brume/catalog";
import { DICTS } from "@/lib/demos/brume/i18n";
import { colorFromParam } from "@/lib/demos/brume/url";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const color = colorFromParam(p, (await searchParams).couleur);
  return { title: DICTS.fr.meta.product(displayName(p, color, "fr")), robots: { index: false, follow: false } };
}

export const viewport: Viewport = { themeColor: "#FAFAF8" };

/** The colour comes from ?couleur= (rendered on the server, so the first paint shows the right one). */
export default async function Page({ params, searchParams }: Params) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const color = colorFromParam(p, (await searchParams).couleur);
  return <ProductPage slug={p.slug} color={color} />;
}
