/**
 * Colour change on the product page: at most two layers, and only while the new colour rises.
 *
 *   idle        base = current colour, top = null            → 1 layer
 *   transition  base = old colour, top = new colour (key ↑)  → 2 layers, top revealed by clip-path
 *   end         (animationend or 650 ms fallback) base = new colour, top removed → 1 layer
 *
 * A pick during a transition first finishes it (base = colour being revealed), then starts the new one.
 * Pure functions (unit-tested); `useColorTransition` wraps them in React state.
 */
import { useCallback, useEffect, useReducer } from "react";
import type { ColorId } from "./catalog";

export type ColorLayers = { base: ColorId; top: ColorId | null; key: number };

export const REVEAL_FALLBACK_MS = 650;

export const initialLayers = (c: ColorId): ColorLayers => ({ base: c, top: null, key: 0 });

/** Colour the customer sees (and that goes into the bag). */
export const currentColor = (s: ColorLayers): ColorId => s.top ?? s.base;

/** Number of garment layers in the DOM. */
export const layerCount = (s: ColorLayers) => (s.top ? 2 : 1);

export function pickColor(s: ColorLayers, c: ColorId, animate = true): ColorLayers {
  const settled = s.top ? { ...s, base: s.top, top: null } : s; // finish the running transition at once
  if (c === settled.base) return settled;
  if (!animate) return { base: c, top: null, key: settled.key + 1 };
  return { base: settled.base, top: c, key: settled.key + 1 };
}

/** End of the reveal `key` (stale ends, from an interrupted transition, are ignored). */
export function endTransition(s: ColorLayers, key: number): ColorLayers {
  if (!s.top || key !== s.key) return s;
  return { base: s.top, top: null, key: s.key };
}

type Action = { type: "pick"; color: ColorId; animate: boolean } | { type: "end"; key: number } | { type: "reset"; color: ColorId };

function reducer(s: ColorLayers, a: Action): ColorLayers {
  if (a.type === "pick") return pickColor(s, a.color, a.animate);
  if (a.type === "end") return endTransition(s, a.key);
  return initialLayers(a.color);
}

export function useColorTransition(initial: ColorId) {
  const [layers, dispatch] = useReducer(reducer, initial, initialLayers);

  // Fallback when animationend never fires (hidden tab, animation disabled…)
  useEffect(() => {
    if (!layers.top) return;
    const key = layers.key;
    const id = window.setTimeout(() => dispatch({ type: "end", key }), REVEAL_FALLBACK_MS);
    return () => window.clearTimeout(id);
  }, [layers.top, layers.key]);

  const pick = useCallback((color: ColorId) => {
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dispatch({ type: "pick", color, animate });
  }, []);
  const end = useCallback((key: number) => dispatch({ type: "end", key }), []);
  const reset = useCallback((color: ColorId) => dispatch({ type: "reset", color }), []);

  return { layers, color: currentColor(layers), pick, end, reset };
}
