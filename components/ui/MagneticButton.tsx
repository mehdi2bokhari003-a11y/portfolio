"use client";
/**
 * Wrapper that pulls its child toward the mouse pointer (magnetic effect).
 * Only on devices with a precise pointer and when motion is allowed.
 * STRENGTH: 0.3 = moves 30 % of the distance between the pointer and the center.
 */
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

const STRENGTH = 0.3;

export function MagneticButton({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.finePointer, () => {
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * STRENGTH);
          y((e.clientY - (r.top + r.height / 2)) * STRENGTH);
        };
        const reset = () => {
          x(0);
          y(0);
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", reset);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", reset);
        };
      });
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={`inline-block ${className}`}>
      {children}
    </span>
  );
}
