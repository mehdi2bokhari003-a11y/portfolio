"use client";
import { useSyncExternalStore } from "react";

/**
 * Subscribes to a CSS media query.
 * On the server (and during hydration) it returns `serverValue`,
 * then the real value once the page runs in the browser.
 */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
