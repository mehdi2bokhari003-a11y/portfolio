/**
 * Real cut-out photo of a product (public/demos/magasin/products/<name>-600|1200.webp),
 * or a photo added in the admin (data: URL), shown in a 200 × 240 box (object-contain). view="back" falls back to the front when there is no back photo.
 */
import { type ColorId, productBySlug } from "@/lib/demos/magasin/catalog";

type Props = { slug: string; color: ColorId; label: string; view?: "front" | "back"; sizes?: string; priority?: boolean; className?: string; aspect?: string; /** Rack: the photo hangs from the top of its box (on the hook). */ top?: boolean };

export const photoFor = (slug: string, color: ColorId, view: "front" | "back" = "front") => {
  const p = productBySlug(slug)?.photos[color];
  if (!p) return null;
  return view === "back" && p.back ? p.back : p.front;
};

export function ProductImage({ slug, color, label, view = "front", sizes = "(min-width: 768px) 30vw, 60vw", priority, className = "", aspect = "aspect-[200/240]", top = false }: Props) {
  const base = photoFor(slug, color, view);
  return (
    <span className={`relative block w-full ${aspect} ${className}`}>
      {base && (
        // Plain <img>: the two exported widths are the srcset (no need for the image optimiser)
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={base.startsWith("data:") ? base : `/demos/magasin/products/${base}-600.webp`}
          srcSet={base.startsWith("data:") ? undefined : `/demos/magasin/products/${base}-600.webp 600w, /demos/magasin/products/${base}-1200.webp 1200w`}
          sizes={sizes}
          alt={label}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          draggable={false}
          className={`absolute inset-0 size-full object-contain ${top ? "object-top" : ""}`}
        />
      )}
    </span>
  );
}
