/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  À COMPLÉTER — tout ce qui manque à la démo privée /demos/magasin est ICI.
 *  Chaque valeur "TODO" est remplacée sur le site par un texte neutre
 *  (« Votre boutique », « Prix sur demande », lien désactivé…) tant qu'elle n'est pas remplie.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const TODO = "TODO";
export type Todo = typeof TODO;
export const isSet = <T>(v: T | Todo): v is T => v !== TODO && v !== "";

/** Nom du magasin (affiché dans l'en-tête, le pied de page, le titre de l'onglet et le message WhatsApp). */
export const SHOP_NAME: string = "BMH";
/** Affiché tant que SHOP_NAME n'est pas rempli. */
export const SHOP_NAME_FALLBACK = "Votre boutique";

/** Logo, fichier dans public/demos/magasin/ (ex. "/demos/magasin/logo.png"). Sans logo, le nom est écrit en texte. */
export const SHOP_LOGO: string = "/demos/magasin/brand/bmh-logo.webp";

/** TODO: numéro WhatsApp qui reçoit les commandes, format international sans "+" ni espaces (ex. "2126XXXXXXXX"). */
export const WHATSAPP_NUMBER: string = TODO;

/** Lien du compte Instagram (ex. "https://www.instagram.com/nom_du_compte/"). */
export const INSTAGRAM_URL: string = "https://www.instagram.com/bmh.morocco/";
/** Nom du compte Instagram affiché, sans "@" (ex. "nom_du_compte"). */
export const INSTAGRAM_HANDLE: string = "bmh.morocco";

/**
 * TODO: prix en DH, par produit (slug → prix). "TODO" = « Prix sur demande » sur le site,
 * et la ligne part dans la commande WhatsApp sans prix.
 */
export const PRICES: Record<string, number | Todo> = {
  "hoodie-reverie": TODO,
  "t-shirt-delave-twenty-four": TODO,
  "t-shirt-delave-two-thousand": TODO,
  "t-shirt-brode-blanc": TODO,
  "t-shirt-route-222": TODO,
  "sneakers-new-balance": TODO,
  "sneakers-asics": TODO,
  "doudoune-burberry": TODO,
  "ensemble-represent": TODO,
  "sacoche-gucci": TODO,
  "sacoche-burberry": TODO,
};

/** TODO: frais de livraison en DH par ville ("TODO" = « à confirmer » ; mettre 0 pour offerte). */
export const SHIPPING_FEES: Record<"tanger" | "tetouan" | "rabat" | "casablanca" | "marrakech" | "fes" | "agadir" | "autre", number | Todo> = {
  tanger: TODO,
  tetouan: TODO,
  rabat: TODO,
  casablanca: TODO,
  marrakech: TODO,
  fes: TODO,
  agadir: TODO,
  autre: TODO,
};

// ─── Dérivés (rien à modifier ci-dessous) ───────────────────────────────────
export const shopName = () => (isSet(SHOP_NAME) ? SHOP_NAME : SHOP_NAME_FALLBACK);

export const whatsappUrl = (text: string) =>
  isSet(WHATSAPP_NUMBER) ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
