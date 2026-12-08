/**
 * BRUME — FICTITIOUS streetwear brand from Tangier. Single source of truth (sample data):
 * colours, products (kind, price in DH, colours, sizes, stock, material, measurements),
 * the rack, the lookbook, the 7 looks, delivery fees and the free-delivery threshold.
 *
 * Prices: BRUME is placed as a premium local label, above mass-market streetwear sold in
 * Morocco (hoodies 179–299 DH, tees 74–140 DH, a few labels around 600 DH for a hoodie),
 * checked in December 2026:
 * - https://www.marjanemall.ma/p/hoodie-dima-maroc-bounou-rouge-unisexe-manches-longues-aaaan65885-0001-group
 * - https://www.jumia.ma/slp/sweat-carte-maroc-design
 * - https://telquel.ma/2024/08/09/streetwear-marocain-le-fil-dariane-de-la-mode-locale%e2%80%89_1888277
 * Weights and compositions are the usual ones for premium streetwear basics (heavy cotton
 * fleece ≈ 400–450 g/m², tees 200–260 g/m², canvas 12 oz).
 */

export type Kind = "hoodie" | "tshirt" | "veste" | "pantalon" | "bonnet";
export type Size = "S" | "M" | "L" | "XL" | "TU";

export type Color = { id: string; hex: string; fr: string; en: string };

export const COLORS = {
  encre: { id: "encre", hex: "#3B3D40", fr: "Encre", en: "Ink" },
  brume: { id: "brume", hex: "#C9CACC", fr: "Brume", en: "Mist" },
  atlantique: { id: "atlantique", hex: "#1F3FA8", fr: "Atlantique", en: "Atlantic" },
  sauge: { id: "sauge", hex: "#9DB39A", fr: "Sauge", en: "Sage" },
  cacao: { id: "cacao", hex: "#6B4A3A", fr: "Cacao", en: "Cocoa" },
  "orange-brule": { id: "orange-brule", hex: "#F26B1D", fr: "Orange brûlé", en: "Burnt orange" },
  fuchsia: { id: "fuchsia", hex: "#D9367A", fr: "Fuchsia", en: "Fuchsia" },
  ecume: { id: "ecume", hex: "#F2F1EE", fr: "Écume", en: "Foam" },
  nuit: { id: "nuit", hex: "#1E1E20", fr: "Nuit", en: "Night" },
  "gris-chine": { id: "gris-chine", hex: "#B9BAB8", fr: "Gris chiné", en: "Heather grey" },
  ardoise: { id: "ardoise", hex: "#6E7F95", fr: "Ardoise", en: "Slate" },
  "brume-bleue": { id: "brume-bleue", hex: "#9FA9B8", fr: "Brume bleue", en: "Blue mist" },
  sable: { id: "sable", hex: "#D8D2C6", fr: "Sable", en: "Sand" },
  ecru: { id: "ecru", hex: "#E4E1DA", fr: "Écru", en: "Ecru" },
  kaki: { id: "kaki", hex: "#5E6248", fr: "Kaki", en: "Khaki" },
} satisfies Record<string, Color>;
export type ColorId = keyof typeof COLORS;

export type Measure = { a: number; b: number }; // hoodie/tee/jacket: chest/length · trousers: waist/inseam (cm)

export type Product = {
  slug: string;
  kind: Kind;
  /** zip: zipped hoodie (zip drawn on the hoodie). */
  zip?: boolean;
  name: { fr: string; en: string };
  /** Shown as "Hoodie Brume": the colour is part of the name. */
  colorInName: boolean;
  price: number;
  colors: ColorId[];
  sizes: Size[];
  /** Pieces left per size (0 = sold out). */
  stock: Partial<Record<Size, number>>;
  measures: Partial<Record<Size, Measure>>;
  material: { fr: string; en: string };
};

const TOPS: Size[] = ["S", "M", "L", "XL"];
const chest = (base: number, len: number): Partial<Record<Size, Measure>> => ({
  S: { a: base, b: len },
  M: { a: base + 3, b: len + 2 },
  L: { a: base + 6, b: len + 4 },
  XL: { a: base + 9, b: len + 6 },
});

export const PRODUCTS: Product[] = [
  {
    slug: "hoodie", kind: "hoodie", name: { fr: "Hoodie", en: "Hoodie" }, colorInName: true, price: 590,
    colors: ["brume", "atlantique", "orange-brule", "fuchsia", "encre", "sauge", "cacao"], sizes: TOPS,
    stock: { S: 4, M: 9, L: 6, XL: 0 }, measures: chest(57, 70),
    material: { fr: "Molleton 100 % coton 420 g/m², gratté à l'intérieur. Épaules tombantes, poignets et bas côtelés.", en: "100% cotton 420 gsm fleece, brushed inside. Dropped shoulders, ribbed cuffs and hem." },
  },
  {
    slug: "hoodie-zippe", kind: "hoodie", zip: true, name: { fr: "Hoodie zippé", en: "Zip hoodie" }, colorInName: true, price: 650,
    colors: ["encre", "gris-chine", "kaki"], sizes: TOPS,
    stock: { S: 0, M: 5, L: 7, XL: 3 }, measures: chest(58, 70),
    material: { fr: "Molleton 100 % coton 420 g/m², zip métal double curseur, poches kangourou.", en: "100% cotton 420 gsm fleece, two-way metal zip, kangaroo pockets." },
  },
  {
    slug: "t-shirt", kind: "tshirt", name: { fr: "T-shirt", en: "T-shirt" }, colorInName: true, price: 240,
    colors: ["ecume", "cacao", "encre", "sauge"], sizes: TOPS,
    stock: { S: 12, M: 15, L: 10, XL: 6 }, measures: chest(53, 71),
    material: { fr: "Jersey 100 % coton peigné 220 g/m², col côtelé, coupe droite.", en: "100% combed cotton 220 gsm jersey, ribbed collar, straight fit." },
  },
  {
    slug: "t-shirt-oversize", kind: "tshirt", name: { fr: "T-shirt oversize", en: "Oversized T-shirt" }, colorInName: false, price: 290,
    colors: ["encre", "ecru", "atlantique"], sizes: TOPS,
    stock: { S: 3, M: 0, L: 8, XL: 5 }, measures: chest(59, 73),
    material: { fr: "Jersey lourd 100 % coton 260 g/m², épaules tombantes, coupe ample.", en: "Heavy 100% cotton 260 gsm jersey, dropped shoulders, boxy fit." },
  },
  {
    slug: "veste-coach", kind: "veste", name: { fr: "Veste Coach", en: "Coach Jacket" }, colorInName: false, price: 790,
    colors: ["nuit", "kaki", "sable"], sizes: TOPS,
    stock: { S: 2, M: 4, L: 0, XL: 2 }, measures: chest(60, 69),
    material: { fr: "100 % polyamide déperlant, doublure maille polyester, pressions métal, cordon de serrage.", en: "Water-repellent 100% polyamide, polyester mesh lining, metal snaps, drawcord hem." },
  },
  {
    slug: "veste-travail", kind: "veste", name: { fr: "Veste de travail", en: "Work Jacket" }, colorInName: false, price: 850,
    colors: ["sable", "encre"], sizes: TOPS,
    stock: { S: 1, M: 3, L: 3, XL: 0 }, measures: chest(61, 70),
    material: { fr: "Toile 100 % coton 12 oz (≈ 400 g/m²), coutures triples, poches poitrine.", en: "100% cotton 12 oz canvas (≈ 400 gsm), triple stitching, chest pockets." },
  },
  {
    slug: "jogging-lourd", kind: "pantalon", name: { fr: "Jogging Lourd", en: "Heavy Joggers" }, colorInName: false, price: 490,
    colors: ["gris-chine", "encre", "ardoise", "brume-bleue", "sable", "ecru"], sizes: TOPS,
    stock: { S: 6, M: 8, L: 0, XL: 4 },
    measures: { S: { a: 72, b: 76 }, M: { a: 76, b: 78 }, L: { a: 80, b: 80 }, XL: { a: 84, b: 82 } },
    material: { fr: "Molleton 100 % coton 420 g/m², taille élastiquée, cordon, bas droits.", en: "100% cotton 420 gsm fleece, elastic waist, drawcord, straight legs." },
  },
  {
    slug: "pantalon-large", kind: "pantalon", name: { fr: "Pantalon large", en: "Wide Trousers" }, colorInName: false, price: 520,
    colors: ["encre", "sable", "kaki"], sizes: TOPS,
    stock: { S: 3, M: 6, L: 5, XL: 2 },
    measures: { S: { a: 74, b: 78 }, M: { a: 78, b: 80 }, L: { a: 82, b: 82 }, XL: { a: 86, b: 84 } },
    material: { fr: "Sergé 100 % coton 300 g/m², coupe large, taille réglable.", en: "100% cotton 300 gsm twill, wide fit, adjustable waist." },
  },
  {
    slug: "jogging-leger", kind: "pantalon", name: { fr: "Jogging léger", en: "Light Joggers" }, colorInName: false, price: 390,
    colors: ["ardoise", "gris-chine"], sizes: TOPS,
    stock: { S: 5, M: 5, L: 4, XL: 0 },
    measures: { S: { a: 72, b: 76 }, M: { a: 76, b: 78 }, L: { a: 80, b: 80 }, XL: { a: 84, b: 82 } },
    material: { fr: "Molleton léger 100 % coton 300 g/m², chevilles côtelées.", en: "Light 100% cotton 300 gsm fleece, ribbed ankles." },
  },
  {
    slug: "bonnet", kind: "bonnet", name: { fr: "Bonnet côtelé", en: "Ribbed Beanie" }, colorInName: false, price: 190,
    colors: ["encre", "orange-brule", "ecru", "sauge"], sizes: ["TU"],
    stock: { TU: 20 }, measures: {},
    material: { fr: "Maille côtelée 50 % laine mérinos, 50 % acrylique, revers large.", en: "50% merino wool, 50% acrylic rib knit, wide cuff." },
  },
  {
    slug: "bonnet-pecheur", kind: "bonnet", name: { fr: "Bonnet pêcheur", en: "Fisherman Beanie" }, colorInName: false, price: 170,
    colors: ["atlantique", "cacao", "gris-chine"], sizes: ["TU"],
    stock: { TU: 0 }, measures: {},
    material: { fr: "Maille 70 % acrylique, 30 % laine, portée courte.", en: "70% acrylic, 30% wool knit, worn short." },
  },
  {
    slug: "t-shirt-manches-longues", kind: "tshirt", name: { fr: "T-shirt manches longues", en: "Long-sleeve T-shirt" }, colorInName: false, price: 320,
    colors: ["ecume", "encre"], sizes: TOPS,
    stock: { S: 4, M: 6, L: 6, XL: 2 }, measures: chest(54, 72),
    material: { fr: "Jersey 100 % coton 220 g/m², poignets côtelés.", en: "100% cotton 220 gsm jersey, ribbed cuffs." },
  },
];

export const productBySlug = (slug: string | null | undefined) => PRODUCTS.find((p) => p.slug === slug) ?? null;

export function displayName(p: Product, colorId: ColorId, lang: "fr" | "en") {
  if (!p.colorInName) return p.name[lang];
  const c = COLORS[colorId][lang];
  return lang === "fr" ? `${p.name.fr} ${c}` : `${c} ${p.name.en}`;
}

/** The rack on the home page: 8 pieces (product + colour), as in the validated mock-up. */
export const RACK: { slug: string; color: ColorId }[] = [
  { slug: "hoodie", color: "encre" },
  { slug: "hoodie", color: "brume" },
  { slug: "hoodie", color: "atlantique" },
  { slug: "hoodie", color: "sauge" },
  { slug: "hoodie", color: "cacao" },
  { slug: "t-shirt", color: "ecume" },
  { slug: "veste-coach", color: "nuit" },
  { slug: "jogging-lourd", color: "gris-chine" },
];

/** New arrivals grid. */
export const NEW_IN: { slug: string; color: ColorId }[] = [
  { slug: "hoodie", color: "brume" },
  { slug: "veste-coach", color: "nuit" },
  { slug: "jogging-lourd", color: "gris-chine" },
  { slug: "t-shirt", color: "ecume" },
];

/** Lookbook cards (name = place in Tangier). */
export const LOOKBOOK: { place: string; slug: string; color: ColorId; bg: string }[] = [
  { place: "Malabata", slug: "hoodie", color: "encre", bg: "#DCE3EA" },
  { place: "Marshan", slug: "veste-coach", color: "nuit", bg: "#E8E2D8" },
  { place: "Cap Spartel", slug: "hoodie", color: "brume", bg: "#C9D6CF" },
  { place: "Médina", slug: "t-shirt", color: "ecume", bg: "#E3D4C8" },
  { place: "Port", slug: "hoodie", color: "atlantique", bg: "#E2E2DE" },
];

/** New collection: 7 silhouettes (top + joggers). */
export const LOOKS: { top: { slug: string; color: ColorId }; bottom: { slug: string; color: ColorId }; skin: string }[] = [
  { top: { slug: "hoodie", color: "brume" }, bottom: { slug: "jogging-lourd", color: "encre" }, skin: "#B98A68" },
  { top: { slug: "t-shirt", color: "ecume" }, bottom: { slug: "jogging-lourd", color: "ardoise" }, skin: "#8A5E44" },
  { top: { slug: "veste-coach", color: "nuit" }, bottom: { slug: "jogging-lourd", color: "gris-chine" }, skin: "#D2A584" },
  { top: { slug: "hoodie", color: "atlantique" }, bottom: { slug: "jogging-lourd", color: "brume-bleue" }, skin: "#A87556" },
  { top: { slug: "hoodie", color: "sauge" }, bottom: { slug: "jogging-lourd", color: "sable" }, skin: "#C39272" },
  { top: { slug: "hoodie", color: "fuchsia" }, bottom: { slug: "jogging-lourd", color: "ecru" }, skin: "#7A5038" },
  { top: { slug: "t-shirt", color: "cacao" }, bottom: { slug: "jogging-lourd", color: "encre" }, skin: "#B98A68" },
];

/** Delivery (sample fees, DH) and free-delivery threshold. Cash on delivery only. */
export const CITIES = ["tanger", "tetouan", "rabat", "casablanca", "marrakech", "fes", "agadir", "autre"] as const;
export type City = (typeof CITIES)[number];
export const SHIPPING_FEES: Record<City, number> = { tanger: 20, tetouan: 30, rabat: 35, casablanca: 35, marrakech: 40, fes: 40, agadir: 45, autre: 50 };
export const FREE_SHIPPING_FROM = 800;
