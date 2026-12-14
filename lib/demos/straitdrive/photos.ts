/**
 * Photos of the StraitDrive demo (public/demos/straitdrive/photos/), all from Pexels: free,
 * commercial use allowed (https://www.pexels.com/license/). Cropped and resized for the web.
 * StraitDrive is fictitious: the photos show roads and cars in the spirit of the agency,
 * none of them is an agency car.
 */
export type PhotoCredit = { file: string; subject: string; author: string; authorUrl: string; url: string };

export const PEXELS_LICENSE = "https://www.pexels.com/license/";

export const PHOTO_CREDITS: PhotoCredit[] = [
  { file: "hero-morning", subject: "Haut de page, le matin", author: "UMUT RAW", authorUrl: "https://www.pexels.com/@umudicreative/", url: "https://www.pexels.com/photo/scenic-coastal-road-with-sea-view-and-cars-31881091/" },
  { file: "hero-afternoon", subject: "Haut de page, l'après-midi", author: "Domenico Adornato", authorUrl: "https://www.pexels.com/@dome2906/", url: "https://www.pexels.com/photo/scenic-coastal-view-in-sardegna-italy-36796782/" },
  { file: "hero-sunset", subject: "Haut de page, au coucher du soleil", author: "Toni Clavel", authorUrl: "https://www.pexels.com/@toni-clavel-62572784/", url: "https://www.pexels.com/photo/scenic-coastal-road-at-sunset-with-car-39230979/" },
  { file: "hero-night", subject: "Haut de page, le soir", author: "Alex wolf mx", authorUrl: "https://www.pexels.com/@alexwolfmx/", url: "https://www.pexels.com/photo/cars-on-the-road-during-dusk-13796670/" },
  { file: "cat-city", subject: "Catégorie citadine", author: "Fredrick Eankels", authorUrl: "https://www.pexels.com/@fredrick/", url: "https://www.pexels.com/photo/off-road-car-parked-near-sea-on-sunny-day-4082566/" },
  { file: "cat-sedan", subject: "Catégorie berline", author: "Sahil Singh", authorUrl: "https://www.pexels.com/@sahilcaptures/", url: "https://www.pexels.com/photo/white-hyundai-elantra-12206292/" },
  { file: "cat-suv", subject: "Catégorie SUV", author: "Matheus Bertelli", authorUrl: "https://www.pexels.com/@bertellifotografia/", url: "https://www.pexels.com/photo/dacia-duster-on-dirt-road-19923014/" },
  { file: "cat-van", subject: "Catégorie monospace", author: "Hyundai Motor Group", authorUrl: "https://www.pexels.com/@hyundaimotorgroup/", url: "https://www.pexels.com/photo/a-white-hyundai-staria-minivan-parked-on-a-beach-at-sunset-24536588/" },
  { file: "cat-premium", subject: "Catégorie premium", author: "Mike Bird", authorUrl: "https://www.pexels.com/@mikebird/", url: "https://www.pexels.com/photo/sleek-black-mercedes-hatchback-with-open-doors-31292722/" },
  { file: "cat-prestige", subject: "Catégorie prestige", author: "Erik Mclean", authorUrl: "https://www.pexels.com/@introspectivedsgn/", url: "https://www.pexels.com/photo/modern-car-riding-along-quay-5463073/" },
];
