/** Shareable product links: /demos/magasin/produit/<slug>?couleur=<colour id>. */
import { type ColorId, type Product } from "./catalog";

export const BASE = "/demos/magasin";

export const productHref = (slug: string, color?: ColorId) =>
  `${BASE}/produit/${encodeURIComponent(slug)}${color ? `?couleur=${encodeURIComponent(color)}` : ""}`;

/** Colour from the ?couleur= value; unknown or missing → the product's first colour. */
export function colorFromParam(p: Pick<Product, "colors">, value: string | string[] | null | undefined): ColorId {
  const v = Array.isArray(value) ? value[0] : value;
  return v && (p.colors as string[]).includes(v) ? (v as ColorId) : p.colors[0];
}

export const formatDH = (v: number) => `${v.toLocaleString("fr-FR")} DH`;
/** "590 DH", or "Prix sur demande" while the price is not filled in (shop.ts). */
export const formatPrice = (v: number | null) => (v === null ? "Prix sur demande" : formatDH(v));
