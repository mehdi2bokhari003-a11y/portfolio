"use client";
/**
 * Shop state of the BRUME demo, shared by the home page, product pages and the fitting room:
 * the bag (localStorage, sanitised) and the bag drawer (cart → delivery → WhatsApp).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addLine, type CartLine, count, sanitize, setQty as setLineQty } from "@/lib/demos/brume/cart";
import { type Dict, T } from "@/lib/demos/brume/i18n";
import { applyData } from "@/lib/demos/brume/live";
import { PORTFOLIO_URL } from "@/lib/demos/brume/shop";
import { load, subscribe } from "@/lib/demos/brume/store";
import { CartDrawer } from "./CartDrawer";

const CART_KEY = "brume-cart";

type Ctx = {
  t: Dict;
  lines: CartLine[];
  count: number;
  add: (item: Omit<CartLine, "qty">, qty?: number) => boolean;
  setQty: (item: Omit<CartLine, "qty">, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  /** Increments each time something is added: the bag badge grows for a moment. */
  pulse: number;
  /** Increments each time the admin data is applied (catalogue, prices, stock, texts changed). */
  ver: number;
};

const ShopContext = createContext<Ctx | null>(null);
export function useShop() {
  const c = useContext(ShopContext);
  if (!c) throw new Error("useShop must be used inside <Shop>");
  return c;
}

export function Shop({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const loaded = useRef(false);
  const [ver, setVer] = useState(0);

  // Admin data (this browser), applied after hydration, then followed live (also from another tab)
  useEffect(() => {
    const apply = () => {
      applyData(load());
      setVer((v) => v + 1);
    };
    queueMicrotask(apply);
    return subscribe(apply);
  }, []);
  const linesRef = useRef<CartLine[]>([]);

  const commit = useCallback((next: CartLine[]) => {
    linesRef.current = next;
    setLines(next);
  }, []);

  // Saved bag, read once after hydration (the static HTML has an empty bag)
  useEffect(() => {
    let saved: CartLine[] = [];
    try {
      applyData(load());
      saved = sanitize(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
    } catch {}
    queueMicrotask(() => {
      commit(saved);
      loaded.current = true;
    });
  }, [commit]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  const add = useCallback(
    (item: Omit<CartLine, "qty">, qty = 1) => {
      const next = addLine(linesRef.current, item, qty);
      if (count(next) === count(linesRef.current)) return false;
      commit(next);
      setPulse((p) => p + 1);
      return true;
    },
    [commit],
  );
  const setQty = useCallback((item: Omit<CartLine, "qty">, qty: number) => commit(setLineQty(linesRef.current, item, qty)), [commit]);
  const clear = useCallback(() => commit([]), [commit]);
  const openCart = useCallback(() => setCartOpen(true), []);

  const value = useMemo<Ctx>(() => ({ t: T, lines, count: count(lines), add, setQty, clear, openCart, pulse, ver }), [lines, add, setQty, clear, openCart, pulse, ver]);

  return (
    <ShopContext.Provider value={value}>
      {children}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {/* Portfolio demo: small strip at the bottom of every page, back to the portfolio */}
      <div className="br-attract-hide pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-2">
        <p className="pointer-events-auto m-0 flex items-center gap-2.5 rounded-full bg-br-ink/85 py-1 pr-1 pl-3.5 text-[11px] text-br-bg shadow-[0_6px_18px_rgba(0,0,0,.18)] backdrop-blur">
          <span>{T.concept}</span>
          <a href="/demos/brume-admin" target="_blank" rel="noopener" className="inline-flex min-h-8 items-center px-1 text-br-bg underline underline-offset-2">
            {T.admin}
          </a>
          <a href={PORTFOLIO_URL} className="inline-flex min-h-8 items-center rounded-full bg-br-bg/15 px-3 text-br-bg no-underline hover:bg-br-bg/25">
            {T.back}
          </a>
        </p>
      </div>
    </ShopContext.Provider>
  );
}
