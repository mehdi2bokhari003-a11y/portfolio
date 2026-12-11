/**
 * PRIVATE demo for a real multi-brand shop in Tangier (/demos/magasin, never linked, noindex).
 * Products come from the shop's Instagram screenshots (cut out by scripts/magasin-photos.mjs).
 * Brand only when it is clearly readable on the photo. Prices live in shop.ts (TODO there).
 */
import { PRICES, isSet, SHIPPING_FEES } from "./shop";

export type Category = "hoodies" | "t-shirts" | "vestes" | "ensembles" | "sneakers" | "sacs";
export const CATEGORY_LABEL: Record<Category, string> = {
  hoodies: "Hoodies",
  "t-shirts": "T-shirts",
  vestes: "Vestes",
  ensembles: "Ensembles",
  sneakers: "Sneakers",
  sacs: "Sacs",
};

/** "TU" = taille unique (bags). */
export type Size = "S" | "M" | "L" | "XL" | "40" | "41" | "42" | "43" | "44" | "45" | "TU";
const TOPS: Size[] = ["S", "M", "L", "XL"];
const SHOES: Size[] = ["40", "41", "42", "43", "44", "45"];
const ONE_SIZE: Size[] = ["TU"];

export type Color = { id: string; hex: string; fr: string };
export const COLORS = {
  noir: { id: "noir", hex: "#1C1C1E", fr: "Noir" },
  bordeaux: { id: "bordeaux", hex: "#4A2A2E", fr: "Bordeaux" },
  vert: { id: "vert", hex: "#1F3B33", fr: "Vert sapin" },
  "gris-chine": { id: "gris-chine", hex: "#D4D4D2", fr: "Gris chiné" },
  kaki: { id: "kaki", hex: "#6F7766", fr: "Kaki délavé" },
  marine: { id: "marine", hex: "#353C52", fr: "Marine délavé" },
  blanc: { id: "blanc", hex: "#F7F7F5", fr: "Blanc" },
  "bleu-ciel": { id: "bleu-ciel", hex: "#9DB3D2", fr: "Bleu ciel" },
  gris: { id: "gris", hex: "#8C8E92", fr: "Gris" },
  "bleu-nuit": { id: "bleu-nuit", hex: "#1E2A4A", fr: "Bleu nuit" },
} satisfies Record<string, Color>;
export type ColorId = keyof typeof COLORS;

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
  /** Photo base names in public/demos/magasin/products/ (<name>-600.webp / -1200.webp), per colour. */
  photos: Partial<Record<ColorId, Photo>>;
  /** Added this week ("Arrivages de la semaine"). */
  isNew?: boolean;
};

const photo = (base: string, back = true): Photo => ({ front: base, back: back ? `${base}-dos` : undefined });

export const PRODUCTS: Product[] = [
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

// From the shop's reels (@bmh.morocco): frames taken from the videos. Jackets and the tracksuit are
// photos of the shop (the cut-out did not hold on a busy background); bags are cut out.
PRODUCTS.push(
  {
    slug: "doudoune-burberry", category: "vestes", name: "Doudoune Burberry", colorInName: true, brand: "Burberry",
    colors: ["gris", "bleu-nuit"], sizes: TOPS, isNew: true,
    description: "Doudoune matelassée à capuche, zip et boutons pression, poches zippées. Écusson Burberry sur la manche, capuche doublée du carreau de la marque.",
    photos: { gris: photo("doudoune-burberry-gris", false), "bleu-nuit": photo("doudoune-burberry-marine", false) },
  },
  {
    slug: "ensemble-represent", category: "ensembles", name: "Ensemble Represent Owners' Club", colorInName: false, brand: "Represent",
    colors: ["gris-chine"], sizes: TOPS, isNew: true,
    description: "Sweat à capuche et jogging assortis en molleton gris chiné. « Represent Owners' Club » imprimé en noir au dos.",
    photos: { "gris-chine": photo("ensemble-represent-gris-chine", false) },
  },
  {
    slug: "sacoche-gucci", category: "sacs", name: "Sacoche Gucci", colorInName: false, brand: "Gucci",
    colors: ["noir"], sizes: ONE_SIZE,
    description: "Sacoche en cuir noir embossé du monogramme GG, poche zippée en façade, logo GG en métal, bandoulière siglée.",
    photos: { noir: photo("sacoche-gucci-noir", false) },
  },
  {
    slug: "sacoche-burberry", category: "sacs", name: "Sacoche Burberry", colorInName: false, brand: "Burberry",
    colors: ["noir"], sizes: ONE_SIZE,
    description: "Sacoche à rabat en cuir noir lisse, plaque Burberry en métal sur le rabat, bandoulière réglable.",
    photos: { noir: photo("sacoche-burberry-noir", false) },
  },
);

export const productBySlug = (slug: string | null | undefined) => PRODUCTS.find((p) => p.slug === slug) ?? null;

/** Price in DH, or null = "Prix sur demande" (fill PRICES in shop.ts). */
export function priceOf(p: Pick<Product, "slug">): number | null {
  const v = PRICES[p.slug];
  return v !== undefined && isSet(v) ? v : null;
}

export function displayName(p: Product, colorId: ColorId) {
  return p.colorInName ? `${p.name} ${COLORS[colorId].fr.toLowerCase()}` : p.name;
}

export const CATEGORIES = (Object.keys(CATEGORY_LABEL) as Category[]).filter((c) => PRODUCTS.some((p) => p.category === c));
export const BRANDS = [...new Set(PRODUCTS.flatMap((p) => (p.brand ? [p.brand] : [])))].sort();
export const ALL_SIZES: Size[] = [...TOPS, ...SHOES, ...ONE_SIZE];

/** The rack on the home page: 8 pieces (clothes that hang). */
export const RACK: { slug: string; color: ColorId }[] = [
  { slug: "hoodie-reverie", color: "noir" },
  { slug: "t-shirt-delave-twenty-four", color: "kaki" },
  { slug: "hoodie-reverie", color: "bordeaux" },
  { slug: "t-shirt-route-222", color: "bleu-ciel" },
  { slug: "hoodie-reverie", color: "vert" },
  { slug: "t-shirt-delave-two-thousand", color: "marine" },
  { slug: "hoodie-reverie", color: "gris-chine" },
  { slug: "t-shirt-brode-blanc", color: "blanc" },
];

/** Fitting room: tops and shoes the customer combines. */
export const FITTING_TOPS = PRODUCTS.filter((p) => p.category === "hoodies" || p.category === "t-shirts").flatMap((p) => p.colors.map((color) => ({ slug: p.slug, color })));
export const FITTING_SHOES = PRODUCTS.filter((p) => p.category === "sneakers").flatMap((p) => p.colors.map((color) => ({ slug: p.slug, color })));

/** Delivery: cash on delivery only. Fees per city come from shop.ts (null = to be confirmed). */
export const CITIES = ["tanger", "tetouan", "rabat", "casablanca", "marrakech", "fes", "agadir", "autre"] as const;
export type City = (typeof CITIES)[number];
export const CITY_LABEL: Record<City, string> = { tanger: "Tanger", tetouan: "Tétouan", rabat: "Rabat", casablanca: "Casablanca", marrakech: "Marrakech", fes: "Fès", agadir: "Agadir", autre: "Autre ville" };
export function shippingFee(city: City): number | null {
  const v = SHIPPING_FEES[city];
  return isSet(v) ? v : null;
}
