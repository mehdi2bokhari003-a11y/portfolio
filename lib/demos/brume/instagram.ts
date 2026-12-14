import type { ColorId } from "./catalog";

/**
 * Posts shown in « Vu sur Instagram » (BRUME is fictional: the account is not linked).
 * Garment photos only, files in public/demos/brume/insta/ and products/. A post with `slug`
 * links to that product. The reel fields stay supported (muted MP4, played only while on screen).
 */
export type InstaPost = {
  image: string;
  video?: string;
  /** Instagram reel id, e.g. "DgxrqOxtSI9". */
  reel?: string;
  slug?: string;
  color?: ColorId;
  caption: string;
};

const img = (name: string) => `/demos/brume/insta/${name}.webp`;

const studio = (name: string) => `/demos/brume/products/${name}-1200.webp`;

export const INSTA_POSTS: InstaPost[] = [
  { image: img("cap01"), slug: "hoodie-reverie", color: "noir", caption: "Hoodie Reverie noir, le dos brodé 1972. Du S au XL." },
  { image: img("cap10"), slug: "t-shirt-delave-twenty-four", color: "kaki", caption: "Le délavé « 24 » en kaki. Coupe oversize." },
  { image: img("cap17"), slug: "sneakers-new-balance", color: "gris", caption: "New Balance grises, de retour en boutique." },
  { image: studio("t-shirt-route-222-bleu-ciel-dos"), slug: "t-shirt-route-222", color: "bleu-ciel", caption: "« Route 222 » en bleu ciel, imprimé au dos." },
  { image: img("cap05"), slug: "hoodie-reverie", color: "vert", caption: "Reverie en vert sapin, motif brodé au dos." },
  { image: img("cap12"), slug: "t-shirt-delave-two-thousand", color: "marine", caption: "« 2000 » en marine délavé. Pièces limitées." },
  { image: img("cap19"), slug: "sneakers-asics", color: "noir", caption: "ASICS full black. Pointures 40 à 45." },
  { image: img("cap07"), slug: "hoodie-reverie", color: "gris-chine", caption: "Reverie gris chiné, la plus demandée de la semaine." },
];
