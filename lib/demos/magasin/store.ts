/**
 * Data shared by the shop (/demos/magasin) and its admin (/demos/magasin-admin).
 *
 * DEMO MODE: everything is kept in this browser's localStorage (one JSON document). The admin writes
 * it, the shop reads it (live.ts) and follows the changes, even in another tab (storage event).
 * Swapping this file for a real database (Supabase…) later keeps the same shapes and functions.
 */
import { type Category, CITIES, type City, type Color, type Product, seedCatalog, type Size, SHOES, stockKey, TOPS } from "./catalog";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, isSet, PRICES, SHIPPING_FEES, SHOP_LOGO, SHOP_NAME, SITE, WHATSAPP_NUMBER } from "./shop";

export const STORE_KEY = "magasin-data-v1";
const EVENT = "mg:data";

export type AdminProduct = Product & {
  /** DH, null = "Prix sur demande". */
  price: number | null;
  /** Sale in %, 0 = none. */
  salePct: number;
  hidden: boolean;
  createdAt: string;
};

export type Settings = {
  name: string;
  logo: string;
  whatsapp: string;
  instagramUrl: string;
  instagramHandle: string;
  phone: string;
  address: string;
  hours: string;
  banner: string;
  pitch: string;
  storyTitle: string;
  storyText: string;
  storyPhoto: string;
  categoryPhotos: Record<string, string>;
  shipping: Record<City, number | null>;
  /** Stock at or under this number = "stock bas". */
  lowStock: number;
};

export type OrderStatus = "nouvelle" | "confirmee" | "expediee" | "livree" | "annulee";
export const ORDER_STATUSES: OrderStatus[] = ["nouvelle", "confirmee", "expediee", "livree", "annulee"];
export type OrderLine = { slug: string; color: string; size: string; qty: number; unit: number | null; label: string };
export type Order = {
  id: string;
  number: number;
  at: string;
  channel: "site" | "boutique";
  status: OrderStatus;
  customer: { name: string; phone: string; city: City; address: string };
  lines: OrderLine[];
  shipping: number | null;
  discount: number;
  code?: string;
  payment?: "especes" | "carte";
  /** Stock already taken out for this order. */
  stockOut: boolean;
  note?: string;
  example?: boolean;
};

export type MovementReason = "arrivage" | "commande" | "boutique" | "ajustement" | "annulation";
export type Movement = { id: string; at: string; slug: string; color: string; size: string; delta: number; reason: MovementReason; by: string };

export type Promo = { id: string; code: string; pct: number; scope: "all" | Category; active: boolean; until: string | null };

export type Role = "proprietaire" | "gerant";
export type Account = { id: string; name: string; role: Role; pin: string };

export type Data = {
  version: 1;
  products: AdminProduct[];
  rack: { slug: string; color: string }[];
  colors: Record<string, Color>;
  stock: Record<string, number>;
  movements: Movement[];
  orders: Order[];
  promos: Promo[];
  settings: Settings;
  accounts: Account[];
  views: Record<string, number>;
  nextOrder: number;
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/**
 * Demo accounts (codes to give the owner and the manager; change them in Réglages → Comptes).
 * Kept here, in the seed, so they are never typed in a chat or a commit message.
 */
export const DEMO_ACCOUNTS: Account[] = [
  { id: "owner", name: "Propriétaire", role: "proprietaire", pin: "1234" },
  { id: "manager", name: "Gérant", role: "gerant", pin: "0000" },
];

/** Starting stock: a few pieces per size, some low ones so the alerts show. */
function seedStock(products: Product[]) {
  const stock: Record<string, number> = {};
  let i = 0;
  for (const p of products)
    for (const c of p.colors)
      for (const s of p.sizes) {
        i++;
        stock[stockKey(p.slug, c, s)] = i % 11 === 0 ? 0 : i % 7 === 0 ? 1 : i % 5 === 0 ? 2 : 3 + (i % 6);
      }
  return stock;
}

export function seed(): Data {
  const c = seedCatalog();
  const now = new Date().toISOString();
  const fee = (v: number | string) => (typeof v === "number" ? v : null);
  return {
    version: 1,
    products: c.products.map((p) => {
      const v = PRICES[p.slug];
      return { ...p, price: v !== undefined && isSet(v) ? v : null, salePct: 0, hidden: false, createdAt: now };
    }),
    rack: c.rack,
    colors: c.colors,
    stock: seedStock(c.products),
    movements: [],
    orders: [],
    promos: [],
    settings: {
      name: isSet(SHOP_NAME) ? SHOP_NAME : "",
      logo: isSet(SHOP_LOGO) ? SHOP_LOGO : "",
      whatsapp: isSet(WHATSAPP_NUMBER) ? WHATSAPP_NUMBER : "",
      instagramUrl: isSet(INSTAGRAM_URL) ? INSTAGRAM_URL : "",
      instagramHandle: isSet(INSTAGRAM_HANDLE) ? INSTAGRAM_HANDLE : "",
      phone: "",
      address: "",
      hours: "",
      banner: "Livraison partout au Maroc · Paiement à la livraison",
      pitch: "Hoodies, t-shirts et sneakers sélectionnés à Tanger. Livraison partout au Maroc.",
      storyTitle: "Fait pour les rues de Tanger.",
      storyText:
        "Hoodies épais, t-shirts délavés, sneakers du moment : une sélection multimarque qui change chaque semaine, à essayer au magasin ou à recevoir chez vous.",
      storyPhoto: SITE.storyPhoto,
      categoryPhotos: { ...SITE.categoryPhotos },
      shipping: Object.fromEntries(CITIES.map((k) => [k, fee(SHIPPING_FEES[k])])) as Record<City, number | null>,
      lowStock: 2,
    },
    accounts: DEMO_ACCOUNTS.map((a) => ({ ...a })),
    views: {},
    nextOrder: 1001,
  };
}

let cache: { raw: string | null; data: Data } | null = null;

/** The saved document, or the seed (bad or missing content → seed). */
export function load(): Data {
  if (typeof window === "undefined") return seed();
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
  } catch {}
  if (cache && cache.raw === raw) return cache.data;
  let data = seed();
  if (raw) {
    try {
      const d = JSON.parse(raw) as Data;
      if (d && d.version === 1 && Array.isArray(d.products) && d.settings) data = { ...seed(), ...d, settings: { ...seed().settings, ...d.settings } };
    } catch {}
  }
  cache = { raw, data };
  return data;
}

export function save(d: Data) {
  const raw = JSON.stringify(d);
  try {
    localStorage.setItem(STORE_KEY, raw);
  } catch {
    throw new Error("Espace du navigateur plein : retirez des photos ou réduisez leur taille.");
  }
  cache = { raw, data: d };
  window.dispatchEvent(new Event(EVENT));
}

/** Change the data with a function working on a copy, then save it. Returns the new data. */
export function update(fn: (d: Data) => void): Data {
  const d = JSON.parse(JSON.stringify(load())) as Data;
  fn(d);
  save(d);
  return d;
}

/** Calls back when the data changes in this tab or another one. */
export function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORE_KEY || e.key === null) cb();
  };
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function reset() {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {}
  cache = null;
  window.dispatchEvent(new Event(EVENT));
}

// ─── Helpers used by the shop and the admin ────────────────────────────────

export const orderSubtotal = (o: Pick<Order, "lines">) => o.lines.reduce((s, l) => s + (l.unit ?? 0) * l.qty, 0);
export const orderComplete = (o: Pick<Order, "lines">) => o.lines.every((l) => l.unit !== null);
export const orderTotal = (o: Order) => Math.max(0, orderSubtotal(o) - o.discount) + (o.shipping ?? 0);
/** Orders that count in the turnover. */
export const counted = (o: Order) => o.status !== "annulee" && o.status !== "nouvelle";

/** Move stock (and log it). Untracked variants start at 0. */
export function moveStock(d: Data, v: { slug: string; color: string; size: string }, delta: number, reason: MovementReason, by: string) {
  if (!delta) return;
  const k = stockKey(v.slug, v.color, v.size);
  d.stock[k] = Math.max(0, (d.stock[k] ?? 0) + delta);
  d.movements.unshift({ id: uid(), at: new Date().toISOString(), ...v, delta, reason, by });
  d.movements = d.movements.slice(0, 500);
}

/** Takes the pieces of an order out of the stock, once. */
export function takeOut(d: Data, o: Order, by: string) {
  if (o.stockOut) return;
  for (const l of o.lines) moveStock(d, l, -l.qty, o.channel === "boutique" ? "boutique" : "commande", by);
  o.stockOut = true;
}
/** Puts them back (cancelled order). */
export function putBack(d: Data, o: Order, by: string) {
  if (!o.stockOut) return;
  for (const l of o.lines) moveStock(d, l, l.qty, "annulation", by);
  o.stockOut = false;
}

/** A promo code valid today, or null. */
export function findPromo(d: Data, code: string): Promo | null {
  const c = code.trim().toUpperCase();
  if (!c) return null;
  const today = new Date().toISOString().slice(0, 10);
  return d.promos.find((p) => p.active && p.code.toUpperCase() === c && (!p.until || p.until >= today)) ?? null;
}
/** Discount of a promo on some lines (only the lines with a known price, in the promo's category). */
export function promoDiscount(d: Data, promo: Promo, lines: { slug: string; qty: number; unit: number | null }[]) {
  const base = lines.reduce((s, l) => {
    const p = d.products.find((x) => x.slug === l.slug);
    if (!p || l.unit === null || (promo.scope !== "all" && p.category !== promo.scope)) return s;
    return s + l.unit * l.qty;
  }, 0);
  return Math.round((base * promo.pct) / 100);
}

/** Sizes offered for a category. */
export const sizesFor = (c: Category): Size[] => (c === "sneakers" ? SHOES : c === "accessoires" ? ["TU"] : TOPS);

/** Example orders and prices, to show the admin to the shop (Réglages → Données de démonstration). */
export function withExamples(d: Data) {
  const demoPrices: Record<string, number> = {
    "hoodie-reverie": 390,
    "t-shirt-delave-twenty-four": 220,
    "t-shirt-delave-two-thousand": 220,
    "t-shirt-brode-blanc": 199,
    "t-shirt-route-222": 199,
    "sneakers-new-balance": 890,
    "sneakers-asics": 790,
  };
  for (const p of d.products) if (p.price === null && demoPrices[p.slug]) p.price = demoPrices[p.slug];
  const people = [
    ["Yassine El Amrani", "0661 23 45 67", "tanger"],
    ["Salma Bennani", "0670 11 22 33", "casablanca"],
    ["Hamza Ouazzani", "0655 98 76 54", "tanger"],
    ["Imane Tazi", "0612 34 56 78", "rabat"],
    ["Anas Chraibi", "0699 87 65 43", "tetouan"],
    ["Yassine El Amrani", "0661 23 45 67", "tanger"],
    ["Rania Alaoui", "0677 45 12 89", "marrakech"],
  ] as const;
  const statuses: OrderStatus[] = ["nouvelle", "nouvelle", "confirmee", "expediee", "livree", "livree", "annulee"];
  const visible = d.products.filter((p) => !p.hidden);
  people.forEach(([name, phone, city], i) => {
    const at = new Date(Date.now() - (i * 26 + 3) * 3600_000).toISOString();
    const lines: OrderLine[] = [0, 1].slice(0, 1 + (i % 2)).map((j) => {
      const p = visible[(i * 2 + j) % visible.length];
      const color = p.colors[(i + j) % p.colors.length];
      return { slug: p.slug, color, size: p.sizes[(i + 1) % p.sizes.length], qty: 1, unit: p.price, label: p.colorInName ? `${p.name} ${d.colors[color]?.fr.toLowerCase() ?? ""}` : p.name };
    });
    const o: Order = {
      id: uid(),
      number: d.nextOrder++,
      at,
      channel: i === 4 ? "boutique" : "site",
      status: statuses[i],
      customer: { name, phone, city, address: city === "tanger" ? "Bd Mohammed V, Tanger" : "Centre-ville" },
      lines,
      shipping: i === 4 ? 0 : (d.settings.shipping[city] ?? (city === "tanger" ? 20 : 35)),
      discount: 0,
      stockOut: false,
      example: true,
      payment: i === 4 ? "especes" : undefined,
    };
    if (o.status !== "nouvelle" && o.status !== "annulee") takeOut(d, o, "Exemple");
    d.orders.unshift(o);
  });
  d.orders.sort((a, b) => b.at.localeCompare(a.at));
  if (!d.promos.length) d.promos.push({ id: uid(), code: "BMH10", pct: 10, scope: "all", active: true, until: null });
  for (const [i, p] of visible.entries()) d.views[p.slug] = (d.views[p.slug] ?? 0) + 40 + ((i * 37) % 120);
}
