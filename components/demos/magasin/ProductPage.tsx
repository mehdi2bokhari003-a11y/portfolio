"use client";
/** /demos/magasin/produit/<slug>: header (back to the rack, bag) + the product view. */
import { type ColorId, productBySlug } from "@/lib/demos/magasin/catalog";
import { BASE } from "@/lib/demos/magasin/url";
import { SubHeader } from "./Chrome";
import { ProductView } from "./ProductView";
import { useShop } from "./Shop";

export function ProductPage({ slug, color }: { slug: string; color: ColorId }) {
  const { t } = useShop();
  const product = productBySlug(slug)!;
  return (
    <div className="min-h-svh bg-br-bg">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      {/* key: switching product resets the view (colour, size, side) */}
      <ProductView key={slug} product={product} initialColor={color} />
    </div>
  );
}
