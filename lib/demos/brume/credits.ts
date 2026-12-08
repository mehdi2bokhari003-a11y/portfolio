/**
 * BRUME photo credits (public/demos/brume/products/<slug>-<colour>.webp, 1000 × 1200,
 * transparent background). Shown on /demos/brume/credits.
 */
import type { PhotoCredit } from "../credits";

const TEE = {
  author: "mockupbee",
  authorUrl: "https://www.pexels.com/@mockupbee-221716013/",
  source: "Pexels",
  url: "https://www.pexels.com/photo/white-t-shirt-on-white-surface-12039633/",
} as const;

export const CREDITS: PhotoCredit[] = [
  { file: "t-shirt-ecume.webp", subject: "T-shirt — Écume", ...TEE, edits: "détouré" },
  { file: "t-shirt-cacao.webp", subject: "T-shirt — Cacao", ...TEE, edits: "détouré, recoloré" },
  { file: "t-shirt-encre.webp", subject: "T-shirt — Encre", ...TEE, edits: "détouré, recoloré" },
  { file: "t-shirt-sauge.webp", subject: "T-shirt — Sauge", ...TEE, edits: "détouré, recoloré" },
];
