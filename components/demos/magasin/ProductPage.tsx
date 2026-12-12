"use client";
/** /demos/magasin/produit/<slug>: header (back to the rack, bag) + the product view. */
import { type ColorId, productBySlug } from "@/lib/demos/magasin/catalog";
import { BASE, colorFromParam } from "@/lib/demos/magasin/url";
import { SubHeader } from "./Chrome";
import { ProductView } from "./ProductView";
import { useShop } from "./Shop";

export function ProductPage({ slug, color }: { slug: string; color: ColorId | null }) {
  const { t, ver } = useShop();
  const product = productBySlug(slug);
  // A piece added in the admin: its colour comes from the URL, read in the browser
  const initial: ColorId | null = product ? (color && product.colors.includes(color) ? color : colorFromParam(product, typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("couleur"))) : null;
  return (
    <div className="min-h-svh bg-br-bg">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      {product && initial ? (
        // key: switching product resets the view (colour, size, side)
        <ProductView key={slug} product={product} initialColor={initial} />
      ) : (
        <main className="mx-auto max-w-[600px] px-5 py-24 text-center">
          {ver > 0 && (
            <>
              <p className="m-0 font-br-logo text-2xl uppercase">{t.product.missing}</p>
              <a href={BASE} className="mt-6 inline-flex min-h-11 items-center text-[13px]">
                ← {t.product.back}
              </a>
            </>
          )}
        </main>
      )}
    </div>
  );
}
