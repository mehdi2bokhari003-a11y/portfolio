"use client";
import { useMediaQuery } from "./useMediaQuery";

/** True when the visitor asked their system to reduce motion. */
export function useReducedMotion() {
  // Server value `true`: nothing animates before we know the user's preference.
  return useMediaQuery("(prefers-reduced-motion: reduce)", true);
}
