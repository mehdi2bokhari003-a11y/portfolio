import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/demos/magasin/ProductPage";
import { displayName, PRODUCTS, productBySlug } from "@/lib/demos/magasin/catalog";
import { T } from "@/lib/demos/magasin/i18n";
import { colorFromParam } from "@/lib/demos/magasin/url";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return { title: T.meta.title, robots: { index: false, follow: false } };
  const color = colorFromParam(p, (await searchParams).couleur);
  return { title: T.meta.product(displayName(p, color)), robots: { index: false, follow: false } };
}

export const viewport: Viewport = { themeColor: "#FAFAF8" };

/**
 * The colour comes from ?couleur= (rendered on the server, so the first paint shows the right one).
 * Unknown slug: maybe a piece added in the admin (kept in the browser), resolved by ProductPage.
 */
export default async function Page({ params, searchParams }: Params) {
  const slug = decodeURIComponent((await params).slug);
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) notFound();
  const p = productBySlug(slug);
  if (!p) return <ProductPage slug={slug} color={null} />;
  const color = colorFromParam(p, (await searchParams).couleur);
  return <ProductPage slug={p.slug} color={color} />;
}
