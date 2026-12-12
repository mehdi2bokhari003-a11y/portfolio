"use client";
/**
 * Shop state of the private demo, shared by the home page, product pages and the fitting room:
 * the bag (localStorage, sanitised) and the bag drawer (cart → delivery → WhatsApp).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addLine, type CartLine, count, sanitize, setQty as setLineQty } from "@/lib/demos/magasin/cart";
import { type Dict, T } from "@/lib/demos/magasin/i18n";
import { applyData } from "@/lib/demos/magasin/live";
import { load, subscribe } from "@/lib/demos/magasin/store";
import { CartDrawer } from "./CartDrawer";

const CART_KEY = "magasin-cart";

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
      {/* Private proposal: small strip at the bottom of every page */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-2">
        <p className="m-0 rounded-full bg-br-ink/85 px-3.5 py-1.5 text-center text-[11px] text-br-bg shadow-[0_6px_18px_rgba(0,0,0,.18)] backdrop-blur">{T.preview}</p>
      </div>
    </ShopContext.Provider>
  );
}
