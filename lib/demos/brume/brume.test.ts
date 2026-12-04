import { describe, expect, it } from "vitest";
import { COLORS, FREE_SHIPPING_FROM, PRODUCTS, productBySlug, RACK, SHIPPING_FEES } from "./catalog";
import { addLine, count, defaultSize, inStock, remainingForFree, sanitize, setQty, shipping, stockOf, subtotal, total } from "./cart";
import { colorFromParam, productHref } from "./url";

const hoodie = productBySlug("hoodie")!;

describe("catalog", () => {
  it("12 products, every colour exists, the 8 rack pieces exist", () => {
    expect(PRODUCTS).toHaveLength(12);
    for (const p of PRODUCTS) for (const c of p.colors) expect(COLORS[c]).toBeDefined();
    for (const r of RACK) expect(productBySlug(r.slug)?.colors).toContain(r.color);
  });
});

describe("stock per size", () => {
  it("reads the stock and spots sold-out sizes", () => {
    expect(stockOf(hoodie, "M")).toBe(9);
    expect(inStock(hoodie, "XL")).toBe(false);
    expect(stockOf(hoodie, "TU")).toBe(0);
  });
  it("default size: M when available, else the first size in stock, else none", () => {
    expect(defaultSize(hoodie)).toBe("M");
    expect(defaultSize(productBySlug("t-shirt-oversize")!)).toBe("S"); // M sold out
    expect(defaultSize(productBySlug("bonnet-pecheur")!)).toBeNull(); // sold out
  });
});

describe("cart", () => {
  it("adds and merges the same product/colour/size", () => {
    let c = addLine([], { slug: "hoodie", color: "brume", size: "M" });
    c = addLine(c, { slug: "hoodie", color: "brume", size: "M" }, 2);
    c = addLine(c, { slug: "hoodie", color: "encre", size: "M" });
    expect(c).toEqual([
      { slug: "hoodie", color: "brume", size: "M", qty: 3 },
      { slug: "hoodie", color: "encre", size: "M", qty: 1 },
    ]);
    expect(count(c)).toBe(4);
    expect(subtotal(c)).toBe(4 * 590);
  });
  it("never goes above the stock, refuses sold-out sizes", () => {
    expect(addLine([], { slug: "hoodie", color: "brume", size: "S" }, 50)[0].qty).toBe(4);
    expect(addLine([], { slug: "hoodie", color: "brume", size: "XL" })).toEqual([]);
  });
  it("set quantity, 0 removes the line", () => {
    const c = addLine([], { slug: "t-shirt", color: "ecume", size: "L" }, 2);
    expect(setQty(c, { slug: "t-shirt", color: "ecume", size: "L" }, 5)[0].qty).toBe(5);
    expect(setQty(c, { slug: "t-shirt", color: "ecume", size: "L" }, 99)[0].qty).toBe(10);
    expect(setQty(c, { slug: "t-shirt", color: "ecume", size: "L" }, 0)).toEqual([]);
  });
});

describe("delivery", () => {
  it("fee depends on the city", () => {
    expect(shipping("tanger", 240)).toBe(SHIPPING_FEES.tanger);
    expect(shipping("agadir", 240)).toBe(SHIPPING_FEES.agadir);
  });
  it(`free from ${FREE_SHIPPING_FROM} DH, and "X DH left" before`, () => {
    expect(shipping("agadir", FREE_SHIPPING_FROM)).toBe(0);
    expect(remainingForFree(590)).toBe(FREE_SHIPPING_FROM - 590);
    expect(remainingForFree(1180)).toBe(0);
  });
  it("total = subtotal + delivery", () => {
    const one = addLine([], { slug: "hoodie", color: "brume", size: "M" });
    expect(total(one, "rabat")).toBe(590 + SHIPPING_FEES.rabat);
    expect(total(addLine(one, { slug: "hoodie", color: "brume", size: "M" }), "rabat")).toBe(1180);
  });
  it("empty cart: no delivery fee", () => expect(shipping("autre", 0)).toBe(0));
});

describe("saved cart (localStorage) is sanitised", () => {
  it("drops unknown products, colours, sizes and clamps quantities", () => {
    expect(
      sanitize([
        { slug: "hoodie", color: "brume", size: "M", qty: 2 },
        { slug: "nope", color: "brume", size: "M", qty: 1 },
        { slug: "hoodie", color: "rouge", size: "M", qty: 1 },
        { slug: "hoodie", color: "brume", size: "XXL", qty: 1 },
        { slug: "hoodie", color: "encre", size: "S", qty: 99 },
        "junk",
      ]),
    ).toEqual([
      { slug: "hoodie", color: "brume", size: "M", qty: 2 },
      { slug: "hoodie", color: "encre", size: "S", qty: 4 },
    ]);
    expect(sanitize(null)).toEqual([]);
  });
});

describe("product URL", () => {
  it("encodes slug and colour", () => {
    expect(productHref("hoodie", "orange-brule")).toBe("/demos/brume/produit/hoodie?couleur=orange-brule");
    expect(productHref("t-shirt")).toBe("/demos/brume/produit/t-shirt");
    expect(productHref("a b", "brume")).toBe("/demos/brume/produit/a%20b?couleur=brume");
  });
  it("reads the colour back, falling back to the first colour", () => {
    expect(colorFromParam(hoodie, "fuchsia")).toBe("fuchsia");
    expect(colorFromParam(hoodie, ["atlantique", "encre"])).toBe("atlantique");
    expect(colorFromParam(hoodie, "kaki")).toBe("brume");
    expect(colorFromParam(hoodie, undefined)).toBe("brume");
  });
});
