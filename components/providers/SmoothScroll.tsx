"use client";
/**
 * Smooth scrolling with Lenis, driven by GSAP's ticker so that
 * ScrollTrigger animations and the scroll position never drift apart.
 *
 * Disabled on touch screens (native scrolling feels better there)
 * and when the visitor prefers reduced motion.
 */
import Lenis from "lenis";
import { createContext, useContext, useEffect, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useIsTouch } from "@/hooks/useIsTouch";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const LenisContext = createContext<Lenis | null>(null);

/** Access the Lenis instance (null when smooth scrolling is disabled). */
export const useLenis = () => useContext(LenisContext);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const touch = useIsTouch();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced || touch) return;

    const instance = new Lenis({
      lerp: 0.1, // 0 → 1: lower = smoother / slower to catch up
      autoRaf: false, // GSAP's ticker drives it (see below)
    });

    // 1. Every Lenis scroll updates ScrollTrigger positions
    instance.on("scroll", ScrollTrigger.update);
    // 2. GSAP's ticker (one requestAnimationFrame for everything) moves Lenis
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Expose the instance to the rest of the app (navbar anchors).
    // Deferred so the state update does not happen synchronously inside the effect.
    const id = requestAnimationFrame(() => setLenis(instance));

    return () => {
      cancelAnimationFrame(id);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP default
      instance.destroy();
      setLenis(null);
    };
  }, [reduced, touch]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
