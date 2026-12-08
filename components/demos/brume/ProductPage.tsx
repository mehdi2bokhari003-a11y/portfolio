"use client";
/** /demos/brume/produit/<slug>: header (back to the rack, bag) + the product view. */
import Link from "next/link";
import type { ColorId } from "@/lib/demos/brume/catalog";
import { productBySlug } from "@/lib/demos/brume/catalog";
import { BASE } from "@/lib/demos/brume/url";
import { SubHeader } from "./Chrome";
import { ProductView } from "./ProductView";
import { useShop } from "./Shop";

export function ProductPage({ slug, color }: { slug: string; color: ColorId }) {
  const { t } = useShop();
  const product = productBySlug(slug)!;
  return (
    <div className="min-h-svh bg-br-bg">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      <ProductView product={product} initialColor={color} />
      <p className="m-0 px-5 pb-6 text-center text-xs text-br-mute md:px-10">
        {t.footer.rights} · {t.footer.credit}{" "}
        <Link href="/" className="inline-flex min-h-11 items-center text-br-ink underline underline-offset-2">
          {t.footer.portfolio}
        </Link>{" "}
        ·{" "}
        <Link href={`${BASE}/credits`} className="inline-flex min-h-11 items-center text-br-ink underline underline-offset-2">
          {t.footer.credits}
        </Link>
      </p>
    </div>
  );
}
