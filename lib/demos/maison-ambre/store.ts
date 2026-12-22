"use client";
/**
 * Browser-side state of the Maison Ambre demo (DEMO MODE: nothing leaves the browser).
 * - the chosen language, kept across pages and visits (?lang=fr|en|ar forces it without saving it:
 *   portfolio card preview);
 * - the manager's changes (price overrides, sold-out dishes), applied on top of menu.ts.
 * Both are read with useSyncExternalStore: the server renders the defaults (French, base menu)
 * and the browser switches to the saved values right after hydration, without a mismatch.
 */
import { useCallback, useSyncExternalStore } from "react";
import { DISHES, LANGS, type Dish, type Lang } from "./menu";

const LANG_KEY = "ma-lang";
const MENU_KEY = "ma-menu-v1";

/* ---------- tiny observable ---------- */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_KEY || e.key === MENU_KEY) {
      cachedLang = null;
      notify();
    }
  };
  window.addEventListener("storage", onStorage); // another tab (e.g. the manager view) saved
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
}

/* ---------- language ---------- */
const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
let cachedLang: Lang | null = null;
/** ?lang= in the first URL wins for this page view (not saved). */
let forcedLang: Lang | null | undefined;

function langSnapshot(): Lang {
  if (forcedLang === undefined) {
    const p = new URLSearchParams(window.location.search).get("lang");
    forcedLang = isLang(p) ? p : null;
  }
  if (forcedLang) return forcedLang;
  if (cachedLang === null) {
    const saved = read(LANG_KEY);
    cachedLang = isLang(saved) ? saved : "fr";
  }
  return cachedLang;
}

export function setLang(lang: Lang) {
  forcedLang = null;
  cachedLang = lang;
  write(LANG_KEY, lang);
  notify();
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, langSnapshot, () => "fr");
}

/* ---------- manager's changes ---------- */
export type Overrides = { prices: Record<string, number>; soldOut: string[] };
const EMPTY: Overrides = { prices: {}, soldOut: [] };

let rawCache: string | null = null;
let parsedCache: Overrides = EMPTY;

function overridesSnapshot(): Overrides {
  const raw = read(MENU_KEY);
  if (raw === rawCache) return parsedCache; // same object while nothing changed (useSyncExternalStore)
  rawCache = raw;
  parsedCache = parse(raw);
  return parsedCache;
}

function parse(raw: string | null): Overrides {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<Overrides>;
    const prices: Record<string, number> = {};
    for (const [slug, n] of Object.entries(v.prices ?? {})) if (isValidPrice(n)) prices[slug] = n;
    const soldOut = Array.isArray(v.soldOut) ? v.soldOut.filter((s): s is string => typeof s === "string") : [];
    return { prices, soldOut };
  } catch {
    return EMPTY;
  }
}

export const isValidPrice = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 9999;

export function saveOverrides(o: Overrides) {
  // Only keep what differs from the base menu
  const prices: Record<string, number> = {};
  for (const d of DISHES) if (o.prices[d.slug] !== undefined && o.prices[d.slug] !== d.price) prices[d.slug] = o.prices[d.slug];
  const soldOut = DISHES.filter((d) => o.soldOut.includes(d.slug)).map((d) => d.slug);
  write(MENU_KEY, Object.keys(prices).length || soldOut.length ? JSON.stringify({ prices, soldOut }) : null);
  notify();
}

export function resetOverrides() {
  write(MENU_KEY, null);
  notify();
}

/** The menu as the guest sees it: current prices, and whether each dish is available. */
export function useMenu() {
  const o = useSyncExternalStore(subscribe, overridesSnapshot, () => EMPTY);
  const priceOf = useCallback((d: Dish) => o.prices[d.slug] ?? d.price, [o]);
  const isAvailable = useCallback((d: Dish) => !o.soldOut.includes(d.slug), [o]);
  return { overrides: o, priceOf, isAvailable };
}
