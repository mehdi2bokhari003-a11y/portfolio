/**
 * Cart logic (pure): lines, quantities, subtotal of the known prices. Prices may be missing
 * ("Prix sur demande", see shop.ts): the totals then say so instead of showing a wrong figure.
 */
import { type ColorId, priceOf, productBySlug, type Product, type Size } from "./catalog";

export type CartLine = { slug: string; color: ColorId; size: Size; qty: number };

/** No stock data for the real shop: at most 10 of a piece per order. */
export const MAX_QTY = 10;

/** Default size: M for clothes, 42 for shoes, else the first one. */
export function defaultSize(p: Product): Size {
  return p.sizes.includes("M") ? "M" : p.sizes.includes("42") ? "42" : p.sizes[0];
}

const same = (a: CartLine, b: Pick<CartLine, "slug" | "color" | "size">) => a.slug === b.slug && a.color === b.color && a.size === b.size;

export function addLine(lines: CartLine[], item: Omit<CartLine, "qty">, qty = 1): CartLine[] {
  if (!productBySlug(item.slug)) return lines;
  const existing = lines.find((l) => same(l, item));
  if (existing) return lines.map((l) => (same(l, item) ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l));
  return [...lines, { ...item, qty: Math.min(MAX_QTY, qty) }];
}

export function setQty(lines: CartLine[], item: Omit<CartLine, "qty">, qty: number): CartLine[] {
  const q = Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
  return q === 0 ? lines.filter((l) => !same(l, item)) : lines.map((l) => (same(l, item) ? { ...l, qty: q } : l));
}

export const count = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);

/** Sum of the known prices, and whether every line has a price. */
export function subtotal(lines: CartLine[]) {
  let sum = 0;
  let complete = true;
  for (const l of lines) {
    const p = productBySlug(l.slug);
    const price = p ? priceOf(p) : null;
    if (price === null) complete = false;
    else sum += price * l.qty;
  }
  return { sum, complete };
}

/** Accepts only well-formed lines (localStorage content is untrusted). */
export function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((l): CartLine[] => {
    if (!l || typeof l !== "object") return [];
    const { slug, color, size, qty } = l as Record<string, unknown>;
    const p = productBySlug(typeof slug === "string" ? slug : null);
    if (!p || typeof color !== "string" || !p.colors.includes(color as ColorId) || typeof size !== "string" || !p.sizes.includes(size as Size)) return [];
    const q = Math.min(MAX_QTY, Math.max(0, Math.floor(Number(qty))));
    return q > 0 ? [{ slug: p.slug, color: color as ColorId, size: size as Size, qty: q }] : [];
  });
}
