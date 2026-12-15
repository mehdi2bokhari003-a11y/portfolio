"use client";
/**
 * Round badge with text written along a circle (SVG <textPath>), rotating forever.
 * It speeds up while the closest `.group` (the project card) is hovered.
 */
import { useId, useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

type Props = { label: string; /** Padlock instead of the arrow: nothing to open. */ locked?: boolean; className?: string };

export function RotatingBadge({ label, locked = false, className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGSVGElement>(null);
  const pathId = `badge-${useId().replace(/:/g, "")}`; // unique id: several badges per page

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        // One full turn every 12 s (change `duration` to adjust the speed)
        const spin = gsap.to(ring.current, { rotation: 360, duration: 12, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
        const card = root.current?.closest(".group");
        if (!card) return;
        // On hover: smoothly reach 3× speed, then come back to 1×
        const fast = contextSafe!(() => {
          gsap.to(spin, { timeScale: 3, duration: 0.6, ease: "power2.out" });
        });
        const slow = contextSafe!(() => {
          gsap.to(spin, { timeScale: 1, duration: 0.8, ease: "power2.out" });
        });
        card.addEventListener("pointerenter", fast);
        card.addEventListener("pointerleave", slow);
        return () => {
          card.removeEventListener("pointerenter", fast);
          card.removeEventListener("pointerleave", slow);
        };
      });
    },
    { scope: root },
  );

  // Text repeated twice around the circle, separated by dots
  const text = `${label} • ${label} • `;
  return (
    <div ref={root} className={`relative grid size-28 place-items-center rounded-full bg-accent text-ink md:size-32 ${className}`}>
      <svg ref={ring} viewBox="0 0 126 126" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <path id={pathId} d="M63,63 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
        </defs>
        <text className="fill-ink font-mono text-[12px] font-bold tracking-[0.18em] uppercase">
          <textPath href={`#${pathId}`}>{text}</textPath>
        </text>
      </svg>
      <span aria-hidden="true" className="text-2xl font-bold">
        {locked ? (
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
        ) : (
          "↗"
        )}
      </span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
