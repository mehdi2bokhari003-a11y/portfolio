"use client";
/**
 * Custom cursor: a circle that follows the mouse with a slight delay (gsap.quickTo).
 * - grows over links and buttons
 * - shows "VIEW" over elements with data-cursor="view" (project cards)
 * The native cursor stays visible (accessibility). Only on precise pointers,
 * never on touch screens or with reduced motion.
 */
import { useRef } from "react";
import { useLang } from "@/components/providers/LangProvider";
import { ui } from "@/data/ui";
import { useIsTouch } from "@/hooks/useIsTouch";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, useGSAP } from "@/lib/gsap";

const FOLLOW = 0.45; // seconds to catch up with the mouse (higher = lazier)

export function Cursor() {
  const touch = useIsTouch();
  const reduced = useReducedMotion();
  if (touch || reduced) return null;
  return <CursorDot />;
}

function CursorDot() {
  const dot = useRef<HTMLDivElement>(null);
  const t = ui[useLang()];
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const el = dot.current!;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0 });
    const x = gsap.quickTo(el, "x", { duration: FOLLOW, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: FOLLOW, ease: "power3.out" });
    let shown = false;

    const move = (e: PointerEvent) => {
      if (!shown) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        gsap.to(el, { scale: 1, duration: 0.3 });
        shown = true;
      }
      x(e.clientX);
      y(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const target = (e.target as Element).closest("[data-cursor], a, button");
      const view = target?.getAttribute("data-cursor") === "view";
      // scale: 1 = idle, 2.6 = over a link/button, 5.5 = "VIEW" bubble
      gsap.to(el, { scale: view ? 5.5 : target ? 2.6 : 1, duration: 0.35, ease: "power3.out" });
      gsap.to(label.current, { opacity: view ? 1 : 0, duration: 0.2 });
    };
    const leave = () => {
      gsap.to(el, { scale: 0, duration: 0.25 });
      shown = false;
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  });

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] grid size-4 place-items-center rounded-full bg-cream mix-blend-difference"
    >
      <span ref={label} className="font-mono text-[3px] font-bold tracking-[0.1em] text-ink opacity-0">
        {t.cursorView}
      </span>
    </div>
  );
}
