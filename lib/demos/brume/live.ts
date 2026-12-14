/**
 * Writes the admin data (store.ts) into the live catalogue, site info and texts of the shop.
 * Called by the shop provider after hydration and on every change (the first paint uses the seed).
 */
import { type ColorId, setCatalog, setShipping } from "./catalog";
import { T } from "./i18n";
import { SITE } from "./shop";
import type { Data } from "./store";

export function applyData(d: Data) {
  const visible = d.products.filter((p) => !p.hidden);
  setCatalog({
    products: visible.map((p) => ({
      slug: p.slug,
      category: p.category,
      name: p.name,
      colorInName: p.colorInName,
      brand: p.brand || undefined,
      colors: p.colors.filter((c) => p.photos[c]) as ColorId[],
      sizes: p.sizes,
      description: p.description,
      photos: p.photos,
      isNew: p.isNew,
    })).filter((p) => p.colors.length > 0),
    rack: d.rack,
    colors: d.colors,
    prices: Object.fromEntries(d.products.map((p) => [p.slug, p.price])),
    sales: Object.fromEntries(d.products.filter((p) => p.salePct > 0).map((p) => [p.slug, p.salePct])),
    stock: d.stock,
  });
  setShipping(d.settings.shipping);
  const s = d.settings;
  Object.assign(SITE, {
    name: s.name,
    logo: s.logo,
    whatsapp: s.whatsapp.replace(/[^0-9]/g, ""),
    instagramUrl: s.instagramUrl,
    instagramHandle: s.instagramHandle.replace(/^@/, ""),
    phone: s.phone,
    address: s.address,
    hours: s.hours,
    storyPhoto: s.storyPhoto,
    categoryPhotos: { ...s.categoryPhotos },
  });
  T.banner = s.banner;
  T.home.pitch = s.pitch;
  T.home.storyTitle = s.storyTitle;
  T.home.storyText = s.storyText;
}
