/**
 * Cart logic (pure, tested in brume.test.ts): lines, quantities capped by the stock of the size,
 * subtotal, delivery fee by city, free delivery from a threshold.
 */
import { type City, type ColorId, FREE_SHIPPING_FROM, productBySlug, type Product, SHIPPING_FEES, type Size } from "./catalog";

export type CartLine = { slug: string; color: ColorId; size: Size; qty: number };

export const stockOf = (p: Pick<Product, "stock">, size: Size) => p.stock[size] ?? 0;
export const inStock = (p: Pick<Product, "stock">, size: Size) => stockOf(p, size) > 0;
/** First size in stock (preferring M), or null if the product is sold out. */
export function defaultSize(p: Product): Size | null {
  if (p.sizes.includes("M") && inStock(p, "M")) return "M";
  return p.sizes.find((s) => inStock(p, s)) ?? null;
}

const same = (a: CartLine, b: Pick<CartLine, "slug" | "color" | "size">) => a.slug === b.slug && a.color === b.color && a.size === b.size;

/** Adds `qty` of a product/colour/size, merging with an existing line, never above the stock. */
export function addLine(lines: CartLine[], item: Omit<CartLine, "qty">, qty = 1): CartLine[] {
  const p = productBySlug(item.slug);
  if (!p) return lines;
  const max = stockOf(p, item.size);
  if (max <= 0) return lines;
  const existing = lines.find((l) => same(l, item));
  if (existing) return lines.map((l) => (same(l, item) ? { ...l, qty: Math.min(max, l.qty + qty) } : l));
  return [...lines, { ...item, qty: Math.min(max, qty) }];
}

/** Sets a line's quantity (0 removes it), capped by the stock. */
export function setQty(lines: CartLine[], item: Omit<CartLine, "qty">, qty: number): CartLine[] {
  const p = productBySlug(item.slug);
  const max = p ? stockOf(p, item.size) : 0;
  const q = Math.max(0, Math.min(max, Math.floor(qty)));
  return q === 0 ? lines.filter((l) => !same(l, item)) : lines.map((l) => (same(l, item) ? { ...l, qty: q } : l));
}

export const count = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);
export const subtotal = (lines: CartLine[]) => lines.reduce((s, l) => s + (productBySlug(l.slug)?.price ?? 0) * l.qty, 0);

export function shipping(city: City, sub: number) {
  return sub >= FREE_SHIPPING_FROM || sub === 0 ? 0 : SHIPPING_FEES[city];
}
/** DH still needed for free delivery (0 when reached). */
export const remainingForFree = (sub: number) => Math.max(0, FREE_SHIPPING_FROM - sub);
export const total = (lines: CartLine[], city: City) => {
  const s = subtotal(lines);
  return s + shipping(city, s);
};

/** Accepts only well-formed lines (localStorage content is untrusted). */
export function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((l): CartLine[] => {
    if (!l || typeof l !== "object") return [];
    const { slug, color, size, qty } = l as Record<string, unknown>;
    const p = productBySlug(typeof slug === "string" ? slug : null);
    if (!p || typeof color !== "string" || !p.colors.includes(color as ColorId) || typeof size !== "string" || !p.sizes.includes(size as Size)) return [];
    const q = Math.min(stockOf(p, size as Size), Math.max(0, Math.floor(Number(qty))));
    return q > 0 ? [{ slug: p.slug, color: color as ColorId, size: size as Size, qty: q }] : [];
  });
}
