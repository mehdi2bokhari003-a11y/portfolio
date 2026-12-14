/**
 * BRUME demo: a fictional multi-brand shop in Tangier (/demos/brume), real garment photos used with permission.
 * Products come from the shop's Instagram screenshots (cut out by scripts/brume-photos.mjs).
 * Brand only when it is clearly readable on the photo. Prices live in shop.ts (TODO there).
 *
 * The lists below are the SEED. The admin (/demos/brume-admin) edits a copy kept in the browser
 * (lib/demos/brume/store.ts) and live.ts writes it back into these same arrays and records,
 * in place, so every component keeps importing PRODUCTS, RACK, COLORS… as before.
 */
import { isSet, PRICES, SHIPPING_FEES, TODO } from "./shop";

export type Category = "hoodies" | "t-shirts" | "vestes" | "pantalons" | "sneakers" | "accessoires";
export const CATEGORY_LABEL: Record<Category, string> = {
  hoodies: "Hoodies",
  "t-shirts": "T-shirts",
  vestes: "Vestes",
  pantalons: "Pantalons",
  sneakers: "Sneakers",
  accessoires: "Accessoires",
};
/** Worn on top in the fitting room. */
export const TOP_CATEGORIES: Category[] = ["hoodies", "t-shirts", "vestes"];

export type Size = "S" | "M" | "L" | "XL" | "40" | "41" | "42" | "43" | "44" | "45" | "TU";
export const TOPS: Size[] = ["S", "M", "L", "XL"];
export const SHOES: Size[] = ["40", "41", "42", "43", "44", "45"];

export type Color = { id: string; hex: string; fr: string };
const SEED_COLORS = {
  noir: { id: "noir", hex: "#1C1C1E", fr: "Noir" },
  bordeaux: { id: "bordeaux", hex: "#4A2A2E", fr: "Bordeaux" },
  vert: { id: "vert", hex: "#1F3B33", fr: "Vert sapin" },
  "gris-chine": { id: "gris-chine", hex: "#D4D4D2", fr: "Gris chiné" },
  kaki: { id: "kaki", hex: "#6F7766", fr: "Kaki délavé" },
  marine: { id: "marine", hex: "#353C52", fr: "Marine délavé" },
  blanc: { id: "blanc", hex: "#F7F7F5", fr: "Blanc" },
  "bleu-ciel": { id: "bleu-ciel", hex: "#9DB3D2", fr: "Bleu ciel" },
  gris: { id: "gris", hex: "#8C8E92", fr: "Gris" },
} satisfies Record<string, Color>;
/** Colour id: the seed ones, or one created in the admin. */
export type ColorId = keyof typeof SEED_COLORS;
export const COLORS: Record<ColorId, Color> = { ...SEED_COLORS };

/** Base name in public/demos/brume/products/, or a data: URL for a photo added in the admin. */
export type Photo = { front: string; back?: string };

export type Product = {
  slug: string;
  category: Category;
  name: string;
  /** "Hoodie Reverie noir": the colour is added to the name. */
  colorInName: boolean;
  /** Only when clearly readable on the screenshot. */
  brand?: string;
  colors: ColorId[];
  sizes: Size[];
  description: string;
  /** Photo base names in public/demos/brume/products/ (<name>-600.webp / -1200.webp), per colour. */
  photos: Partial<Record<ColorId, Photo>>;
  /** Added this week ("Arrivages de la semaine"). */
  isNew?: boolean;
};

const photo = (base: string, back = true): Photo => ({ front: base, back: back ? `${base}-dos` : undefined });

const SEED_PRODUCTS: Product[] = [
  {
    slug: "hoodie-reverie", category: "hoodies", name: "Hoodie Reverie", colorInName: true, brand: "Reverie",
    colors: ["noir", "bordeaux", "vert", "gris-chine"], sizes: TOPS, isNew: true,
    description: "Hoodie oversize, épaules tombantes, poche kangourou. « Reverie » brodé en relief sur la poitrine, grand motif baroque imprimé au dos.",
    photos: {
      noir: photo("hoodie-reverie-noir"),
      // The back cut-out failed (see "à revoir"): no back view in bordeaux until a better photo is added
      bordeaux: photo("hoodie-reverie-bordeaux", false),
      vert: photo("hoodie-reverie-vert"),
      "gris-chine": photo("hoodie-reverie-gris-chine"),
    },
  },
  {
    slug: "t-shirt-delave-twenty-four", category: "t-shirts", name: "T-shirt délavé « 24 »", colorInName: false,
    colors: ["kaki"], sizes: TOPS, isNew: true,
    description: "T-shirt coupe droite en coton effet délavé. « Twenty Four » brodé sur la poitrine, grand « 24 » en appliqué au dos.",
    photos: { kaki: photo("t-shirt-delave-twenty-four-kaki") },
  },
  {
    slug: "t-shirt-delave-two-thousand", category: "t-shirts", name: "T-shirt délavé « 2000 »", colorInName: false,
    colors: ["marine"], sizes: TOPS, isNew: true,
    description: "T-shirt coupe droite en coton effet délavé. « Two Thousand » brodé sur la poitrine, grand « 2000 » en appliqué au dos.",
    photos: { marine: photo("t-shirt-delave-two-thousand-marine") },
  },
  {
    slug: "t-shirt-brode-blanc", category: "t-shirts", name: "T-shirt blanc brodé", colorInName: false,
    colors: ["blanc"], sizes: TOPS,
    description: "T-shirt blanc en coton épais. Petit logo brodé sur la poitrine, grande broderie au dos.",
    photos: { blanc: photo("t-shirt-brode-blanc-blanc") },
  },
  {
    slug: "t-shirt-route-222", category: "t-shirts", name: "T-shirt « Route 222 »", colorInName: false,
    colors: ["bleu-ciel"], sizes: TOPS, isNew: true,
    description: "T-shirt bleu ciel en coton. « Route » brodé ton sur ton sur la poitrine, « Route 222 » brodé au dos.",
    photos: { "bleu-ciel": photo("t-shirt-route-222-bleu-ciel") },
  },
  {
    slug: "sneakers-new-balance", category: "sneakers", name: "Sneakers New Balance", colorInName: true, brand: "New Balance",
    colors: ["gris", "noir"], sizes: SHOES,
    description: "Sneakers running rétro, daim et mesh, semelle épaisse sculptée.",
    photos: { gris: photo("sneakers-new-balance-gris", false), noir: photo("sneakers-new-balance-noir", false) },
  },
  {
    slug: "sneakers-asics", category: "sneakers", name: "Sneakers ASICS", colorInName: true, brand: "ASICS",
    colors: ["noir"], sizes: SHOES,
    description: "Sneakers tout noir, empiècements en daim et mesh, semelle amortissante.",
    photos: { noir: photo("sneakers-asics-noir", false) },
  },
];

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
/** Live list (visible products only), replaced in place by live.ts. */
export const PRODUCTS: Product[] = clone(SEED_PRODUCTS);

export const productBySlug = (slug: string | null | undefined) => PRODUCTS.find((p) => p.slug === slug) ?? null;

/** Sale in %, per product (admin "Promos"). */
export const SALES: Record<string, number> = {};
/** Stock per "slug|colour|size" (admin "Stock"); a missing key = not tracked (always available). */
export const STOCK: Record<string, number> = {};
export const stockKey = (slug: string, color: string, size: string) => `${slug}|${color}|${size}`;
export function stockOf(slug: string, color: string, size: string): number | null {
  const v = STOCK[stockKey(slug, color, size)];
  return typeof v === "number" ? v : null;
}
export const soldOut = (slug: string, color: string, size: string) => stockOf(slug, color, size) === 0;
/** Every size of every colour at 0. */
export const productSoldOut = (p: Product) => p.colors.every((c) => p.sizes.every((s) => soldOut(p.slug, c, s)));

/** Price before the sale, or null = "Prix sur demande" (fill PRICES in shop.ts or in the admin). */
export function basePriceOf(p: Pick<Product, "slug">): number | null {
  const v = PRICES[p.slug];
  return v !== undefined && isSet(v) ? v : null;
}
/** Price paid (sale applied). */
export function priceOf(p: Pick<Product, "slug">): number | null {
  const v = basePriceOf(p);
  const pct = SALES[p.slug] ?? 0;
  return v === null ? null : pct > 0 ? Math.round(v * (1 - pct / 100)) : v;
}

export function displayName(p: Product, colorId: ColorId) {
  return p.colorInName && COLORS[colorId] ? `${p.name} ${COLORS[colorId].fr.toLowerCase()}` : p.name;
}

/** Categories and brands that have at least one product (recomputed by refreshDerived). */
export const CATEGORIES: Category[] = [];
export const BRANDS: string[] = [];
export const ALL_SIZES: Size[] = [...TOPS, ...SHOES, "TU"];

/** The rack on the home page: 8 pieces (clothes that hang). */
const SEED_RACK: { slug: string; color: ColorId }[] = [
  { slug: "hoodie-reverie", color: "noir" },
  { slug: "t-shirt-delave-twenty-four", color: "kaki" },
  { slug: "hoodie-reverie", color: "bordeaux" },
  { slug: "t-shirt-route-222", color: "bleu-ciel" },
  { slug: "hoodie-reverie", color: "vert" },
  { slug: "t-shirt-delave-two-thousand", color: "marine" },
  { slug: "hoodie-reverie", color: "gris-chine" },
  { slug: "t-shirt-brode-blanc", color: "blanc" },
];

export const RACK: { slug: string; color: ColorId }[] = clone(SEED_RACK);

/** Fitting room: tops and shoes the customer combines (recomputed by refreshDerived). */
export const FITTING_TOPS: { slug: string; color: ColorId }[] = [];
export const FITTING_SHOES: { slug: string; color: ColorId }[] = [];

const fill = <T,>(target: T[], items: T[]) => target.splice(0, target.length, ...items);
export function refreshDerived() {
  fill(CATEGORIES, (Object.keys(CATEGORY_LABEL) as Category[]).filter((c) => PRODUCTS.some((p) => p.category === c)));
  fill(BRANDS, [...new Set(PRODUCTS.flatMap((p) => (p.brand ? [p.brand] : [])))].sort());
  const variants = (f: (p: Product) => boolean) => PRODUCTS.filter(f).flatMap((p) => p.colors.filter((c) => p.photos[c]).map((color) => ({ slug: p.slug, color })));
  fill(FITTING_TOPS, variants((p) => TOP_CATEGORIES.includes(p.category)));
  fill(FITTING_SHOES, variants((p) => p.category === "sneakers"));
}
refreshDerived();

/** Fresh copies of the seed (store.ts builds the admin data from them). */
export const seedCatalog = () => ({ products: clone(SEED_PRODUCTS), rack: clone(SEED_RACK), colors: clone(SEED_COLORS) as Record<string, Color> });

/** Called by live.ts with the admin data (visible products only). */
export function setCatalog(d: { products: Product[]; rack: { slug: string; color: string }[]; colors: Record<string, Color>; prices: Record<string, number | null>; sales: Record<string, number>; stock: Record<string, number> }) {
  Object.assign(COLORS, d.colors);
  fill(PRODUCTS, d.products);
  fill(
    RACK,
    d.rack.filter((r) => PRODUCTS.some((p) => p.slug === r.slug && (p.colors as string[]).includes(r.color) && p.photos[r.color as ColorId])) as { slug: string; color: ColorId }[],
  );
  for (const k of Object.keys(PRICES)) delete PRICES[k];
  for (const [k, v] of Object.entries(d.prices)) PRICES[k] = v === null ? TODO : v;
  for (const k of Object.keys(SALES)) delete SALES[k];
  Object.assign(SALES, d.sales);
  for (const k of Object.keys(STOCK)) delete STOCK[k];
  Object.assign(STOCK, d.stock);
  refreshDerived();
}

/** Delivery: cash on delivery only. Fees per city come from shop.ts (null = to be confirmed). */
export const CITIES = ["tanger", "tetouan", "rabat", "casablanca", "marrakech", "fes", "agadir", "autre"] as const;
export type City = (typeof CITIES)[number];
export const CITY_LABEL: Record<City, string> = { tanger: "Tanger", tetouan: "Tétouan", rabat: "Rabat", casablanca: "Casablanca", marrakech: "Marrakech", fes: "Fès", agadir: "Agadir", autre: "Autre ville" };
export function setShipping(fees: Record<City, number | null>) {
  for (const c of CITIES) SHIPPING_FEES[c] = fees[c] ?? TODO;
}
export function shippingFee(city: City): number | null {
  const v = SHIPPING_FEES[city];
  return isSet(v) ? v : null;
}
