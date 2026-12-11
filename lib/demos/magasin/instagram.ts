import type { ColorId } from "./catalog";

/**
 * Posts shown in « Suivez-nous sur Instagram », taken from the shop's Instagram (public/demos/magasin/insta/).
 * Each post links to the product it shows. For a video (reel), add `video: "/demos/magasin/insta/xxx.mp4"`:
 * the photo is then used as the poster, and the video plays muted in a loop when on screen.
 */
export type InstaPost = {
  image: string;
  video?: string;
  slug: string;
  color: ColorId;
  caption: string;
};

const img = (name: string) => `/demos/magasin/insta/${name}.webp`;

export const INSTA_POSTS: InstaPost[] = [
  { image: img("cap01"), slug: "hoodie-reverie", color: "noir", caption: "Hoodie Reverie noir, le dos brodé 1972. Du S au XL." },
  { image: img("cap10"), slug: "t-shirt-delave-twenty-four", color: "kaki", caption: "Le délavé « 24 » en kaki. Coupe oversize." },
  { image: img("cap17"), slug: "sneakers-new-balance", color: "gris", caption: "New Balance grises, de retour en boutique." },
  { image: img("cap05"), slug: "hoodie-reverie", color: "vert", caption: "Reverie en vert sapin, motif brodé au dos." },
  { image: img("cap12"), slug: "t-shirt-delave-two-thousand", color: "marine", caption: "« 2000 » en marine délavé. Pièces limitées." },
  { image: img("cap19"), slug: "sneakers-asics", color: "noir", caption: "ASICS full black. Pointures 40 à 45." },
  { image: img("cap07"), slug: "hoodie-reverie", color: "gris-chine", caption: "Reverie gris chiné, la plus demandée de la semaine." },
  { image: img("cap15"), slug: "t-shirt-route-222", color: "bleu-ciel", caption: "Bleu ciel, broderie ton sur ton. Parfait pour l'été." },
];
