import type { ColorId } from "./catalog";

/**
 * Posts shown in « Suivez-nous sur Instagram », taken from the shop's Instagram (@bmh.morocco),
 * files in public/demos/magasin/insta/. A post with `slug` links to that product; a reel without
 * a product in the catalogue links to the reel on Instagram (`reel` id).
 * Reels: muted MP4 (4:5, ~1 MB), played only while on screen; the photo is the poster.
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

const img = (name: string) => `/demos/magasin/insta/${name}.webp`;
const reel = (id: string, caption: string): InstaPost => ({
  image: `/demos/magasin/insta/reel-${id}.webp`,
  video: `/demos/magasin/insta/reel-${id}.mp4`,
  reel: id,
  caption,
});

export const INSTA_POSTS: InstaPost[] = [
  reel("DgxrqOxtSI9", "Ensemble Represent gris, sweat à capuche et jogging."),
  { image: img("cap01"), slug: "hoodie-reverie", color: "noir", caption: "Hoodie Reverie noir, le dos brodé 1972. Du S au XL." },
  reel("DffqSpjNfjB", "Doudoune grise à capuche, nouvel arrivage d'hiver."),
  { image: img("cap10"), slug: "t-shirt-delave-twenty-four", color: "kaki", caption: "Le délavé « 24 » en kaki. Coupe oversize." },
  { image: img("cap17"), slug: "sneakers-new-balance", color: "gris", caption: "New Balance grises, de retour en boutique." },
  reel("DffrrQ-NU0c", "Doudoune bleu nuit, boutons pression et capuche."),
  { image: img("cap05"), slug: "hoodie-reverie", color: "vert", caption: "Reverie en vert sapin, motif brodé au dos." },
  reel("DcZXATTNjmQ", "Sacoche noire, format compact. Dispo en boutique."),
  { image: img("cap12"), slug: "t-shirt-delave-two-thousand", color: "marine", caption: "« 2000 » en marine délavé. Pièces limitées." },
  { image: img("cap19"), slug: "sneakers-asics", color: "noir", caption: "ASICS full black. Pointures 40 à 45." },
  reel("DcWp1CctPEh", "Sacoche monogramme noire, en rayon à Tanger."),
  { image: img("cap07"), slug: "hoodie-reverie", color: "gris-chine", caption: "Reverie gris chiné, la plus demandée de la semaine." },
];
