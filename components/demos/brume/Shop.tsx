"use client";
/**
 * BRUME shop state, shared by the home page, product pages and the collection:
 * - language (FR default, FR/EN button, ?lang=en|fr; remembered, except in attract mode)
 * - the bag: kept in localStorage (try/catch, sanitised), never written in attract mode
 * - the bag drawer (cart → delivery → confirmation)
 * - attract mode flag (?attract=1: portfolio card preview)
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addLine, type CartLine, count, sanitize, setQty as setLineQty } from "@/lib/demos/brume/cart";
import { DICTS, type Dict, type Lang } from "@/lib/demos/brume/i18n";
import { CartDrawer } from "./CartDrawer";

const CART_KEY = "brume-cart";
const LANG_KEY = "brume-lang";

type Ctx = {
  lang: Lang;
  t: Dict;
  toggleLang: () => void;
  attract: boolean;
  lines: CartLine[];
  count: number;
  /** Returns false when nothing could be added (size sold out / stock reached). */
  add: (item: Omit<CartLine, "qty">, qty?: number) => boolean;
  setQty: (item: Omit<CartLine, "qty">, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  /** Increments each time something is added: the bag badge grows for a moment. */
  pulse: number;
};

const ShopContext = createContext<Ctx | null>(null);
export function useShop() {
  const c = useContext(ShopContext);
  if (!c) throw new Error("useShop must be used inside <Shop>");
  return c;
}

export function Shop({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [attract, setAttract] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [pulse, setPulse] = useState(0);
  const loaded = useRef(false);
  const attractRef = useRef(false);
  const linesRef = useRef<CartLine[]>([]); // always the current bag (for add() to answer right away)

  const commit = useCallback((next: CartLine[]) => {
    linesRef.current = next;
    setLines(next);
  }, []);

  // Read the URL and the saved state once, after hydration (the static HTML is French, empty bag)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isAttract = params.get("attract") === "1";
    attractRef.current = isAttract;
    let savedLang: string | null = null;
    let savedCart: CartLine[] = [];
    if (!isAttract)
      try {
        savedLang = localStorage.getItem(LANG_KEY);
        savedCart = sanitize(JSON.parse(localStorage.getItem(CART_KEY) || "[]"));
      } catch {}
    const p = params.get("lang");
    const pick: Lang = p === "en" || p === "fr" ? p : savedLang === "en" ? "en" : "fr";
    // ?lang= is kept for the next pages of the visit (links carry no query), except in attract mode
    if (!isAttract && (p === "en" || p === "fr"))
      try {
        localStorage.setItem(LANG_KEY, p);
      } catch {}
    queueMicrotask(() => {
      setAttract(isAttract);
      setLang(pick);
      commit(savedCart);
      loaded.current = true;
    });
  }, [commit]);

  // Save the bag (never in attract mode)
  useEffect(() => {
    if (!loaded.current || attractRef.current) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang((l) => {
      const next = l === "fr" ? "en" : "fr";
      if (!attractRef.current)
        try {
          localStorage.setItem(LANG_KEY, next);
        } catch {}
      return next;
    });
  }, []);

  const add = useCallback(
    (item: Omit<CartLine, "qty">, qty = 1) => {
      const next = addLine(linesRef.current, item, qty);
      if (count(next) === count(linesRef.current)) return false; // sold out or stock reached
      commit(next);
      setPulse((p) => p + 1);
      return true;
    },
    [commit],
  );

  // Stable functions: components (e.g. the attract tour) can depend on them without restarting
  const setQty = useCallback((item: Omit<CartLine, "qty">, qty: number) => commit(setLineQty(linesRef.current, item, qty)), [commit]);
  const clear = useCallback(() => commit([]), [commit]);
  const openCart = useCallback(() => setCartOpen(true), []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      t: DICTS[lang],
      toggleLang,
      attract,
      lines,
      count: count(lines),
      add,
      setQty,
      clear,
      openCart,
      pulse,
    }),
    [lang, toggleLang, attract, lines, add, setQty, clear, openCart, pulse],
  );

  return (
    <ShopContext.Provider value={value}>
      {children}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </ShopContext.Provider>
  );
}
