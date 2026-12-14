/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Réglages de départ de la démo BRUME (/demos/brume), boutique fictive. L'admin les modifie ensuite.
 *  Chaque valeur "TODO" est remplacée sur le site par un texte neutre
 *  (« Votre boutique », « Prix sur demande », lien désactivé…) tant qu'elle n'est pas remplie.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const TODO = "TODO";
export type Todo = typeof TODO;
export const isSet = <T>(v: T | Todo): v is T => v !== TODO && v !== "";

/** Back to the portfolio (concept strip and footer credit). */
export const PORTFOLIO_URL = "/#work";

/** Nom du magasin (affiché dans l'en-tête, le pied de page, le titre de l'onglet et le message WhatsApp). */
export const SHOP_NAME: string = "BRUME";
/** Affiché tant que SHOP_NAME n'est pas rempli. */
export const SHOP_NAME_FALLBACK = "Votre boutique";

/** Logo, fichier dans public/demos/brume/ (ex. "/demos/brume/logo.png"). Sans logo, le nom est écrit en texte. */
export const SHOP_LOGO: string = "/demos/brume/brand/brume-logo.webp";

/** TODO: numéro WhatsApp qui reçoit les commandes, format international sans "+" ni espaces (ex. "2126XXXXXXXX"). */
export const WHATSAPP_NUMBER: string = TODO;

/** Lien du compte Instagram (ex. "https://www.instagram.com/nom_du_compte/"). */
// Fictional shop: no real account to link to (the Instagram section shows the handle, without a link).
export const INSTAGRAM_URL: string = "";
/** Nom du compte Instagram affiché, sans "@" (ex. "nom_du_compte"). */
export const INSTAGRAM_HANDLE: string = "brume.tanger";

/**
 * TODO: prix en DH, par produit (slug → prix). "TODO" = « Prix sur demande » sur le site,
 * et la ligne part dans la commande WhatsApp sans prix.
 */
export const PRICES: Record<string, number | Todo> = {
  "hoodie-reverie": 390,
  "t-shirt-delave-twenty-four": 220,
  "t-shirt-delave-two-thousand": 220,
  "t-shirt-brode-blanc": 199,
  "t-shirt-route-222": 199,
  "sneakers-new-balance": 890,
  "sneakers-asics": 790,
};

/** TODO: frais de livraison en DH par ville ("TODO" = « à confirmer » ; mettre 0 pour offerte). */
export const SHIPPING_FEES: Record<"tanger" | "tetouan" | "rabat" | "casablanca" | "marrakech" | "fes" | "agadir" | "autre", number | Todo> = {
  tanger: 20,
  tetouan: 35,
  rabat: 35,
  casablanca: 35,
  marrakech: 40,
  fes: 40,
  agadir: 45,
  autre: 45,
};

// ─── Dérivés (rien à modifier ci-dessous) ───────────────────────────────────
/**
 * Live site info: starts from the values above, then the admin (/demos/brume-admin) overwrites it
 * in place (live.ts). "" = not filled in.
 */
export const SITE = {
  name: isSet(SHOP_NAME) ? SHOP_NAME : "",
  logo: isSet(SHOP_LOGO) ? SHOP_LOGO : "",
  whatsapp: isSet(WHATSAPP_NUMBER) ? WHATSAPP_NUMBER : "",
  instagramUrl: isSet(INSTAGRAM_URL) ? INSTAGRAM_URL : "",
  instagramHandle: isSet(INSTAGRAM_HANDLE) ? INSTAGRAM_HANDLE : "",
  phone: "",
  address: "",
  hours: "",
  storyPhoto: "/demos/brume/insta/cap07.webp",
  categoryPhotos: {
    hoodies: "/demos/brume/insta/cap01.webp",
    "t-shirts": "/demos/brume/insta/cap10.webp",
    sneakers: "/demos/brume/insta/cap17.webp",
  } as Record<string, string>,
};

export const shopName = () => SITE.name || SHOP_NAME_FALLBACK;

export const whatsappUrl = (text: string) =>
  SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
