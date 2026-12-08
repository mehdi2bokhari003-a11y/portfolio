/**
 * StraitDrive photo credits (public/demos/straitdrive/photos/<slug>.webp, 1280 × 800).
 * Indicative photos of the same model (sometimes another generation). Plates are blurred.
 * Shown on /demos/straitdrive/credits.
 */
import type { PhotoCredit } from "../credits";

const PLATE = "recadrée, plaque floutée";

export const CREDITS: PhotoCredit[] = [
  { file: "kia-picanto.webp", subject: "Kia Picanto", author: "Mike Bird", authorUrl: "https://www.pexels.com/@mikebird/", source: "Pexels", url: "https://www.pexels.com/photo/white-kia-picanto-20475132/", edits: "recadrée" },
  { file: "renault-clio.webp", subject: "Renault Clio (génération précédente)", author: "Mike Bird", authorUrl: "https://www.pexels.com/@mikebird/", source: "Pexels", url: "https://www.pexels.com/photo/a-black-modern-renault-clio-sport-16634658/", edits: "recadrée" },
  { file: "peugeot-208.webp", subject: "Peugeot 208", author: "Gezer Amorim", authorUrl: "https://www.pexels.com/@gezerasph/", source: "Pexels", url: "https://www.pexels.com/photo/white-peugeot-208-23156446/", edits: PLATE },
  { file: "dacia-logan.webp", subject: "Dacia Logan", author: "Lukáš Parničan", authorUrl: "https://unsplash.com/@lukasparnican", source: "Unsplash", url: "https://unsplash.com/photos/fRNEZTXXIGA", edits: "recadrée" },
  { file: "hyundai-accent.webp", subject: "Hyundai Accent (génération précédente)", author: "Umar Andrabi", authorUrl: "https://www.pexels.com/@umarandrabi/", source: "Pexels", url: "https://www.pexels.com/photo/blue-hyundai-accent-20573258/", edits: "recadrée" },
  { file: "dacia-duster.webp", subject: "Dacia Duster", author: "Matheus Bertelli", authorUrl: "https://www.pexels.com/@bertellifotografia/", source: "Pexels", url: "https://www.pexels.com/photo/dacia-duster-on-dirt-road-19923014/", edits: PLATE },
  { file: "kia-sportage.webp", subject: "Kia Sportage", author: "Anastasiia Popova", authorUrl: "https://www.pexels.com/@carboneternity/", source: "Pexels", url: "https://www.pexels.com/photo/kia-sportage-cars-offroad-20400581/", edits: "recadrée, plaques floutées" },
  { file: "hyundai-tucson.webp", subject: "Hyundai Tucson", author: "Hyundai Motor Group", authorUrl: "https://www.pexels.com/@hyundaimotorgroup/", source: "Pexels", url: "https://www.pexels.com/photo/gray-hyundai-tucson-19911371/", edits: PLATE },
];
