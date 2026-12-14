"use client";
/**
 * Minimal navbar: hides when scrolling down, comes back when scrolling up.
 * ScrollTrigger tells us the scroll direction (1 = down, -1 = up).
 * Transparent at the very top; as soon as the page is scrolled it gets a dark blurred
 * background (data-scrolled), so it stays readable over the light sections.
 * Every link is at least 44 × 44 px.
 */
import { useRef } from "react";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { site } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** for: shown only in that view (lib/mode.ts). */
const links: { href: `#${string}`; label: string; for?: "client" | "recruiter" }[] = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services", for: "client" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience", for: "recruiter" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // quickTo: one reusable tween, fast to retarget on every scroll event
      const move = gsap.quickTo(ref.current, "yPercent", { duration: 0.35, ease: "power3.out" });
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          ref.current?.setAttribute("data-scrolled", String(self.scroll() > 8));
          const pastHero = self.scroll() > 120; // never hide at the very top
          move(self.direction === 1 && pastHero ? -110 : 0);
        },
      });
      // Show it again as soon as something inside receives keyboard focus
      ref.current?.addEventListener("focusin", () => move(0));
    },
    { scope: ref },
  );

  return (
    <header
      ref={ref}
      data-scrolled="false"
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-300 data-[scrolled=true]:border-cream/10 data-[scrolled=true]:bg-black/70 data-[scrolled=true]:backdrop-blur-md"
    >
      <nav aria-label="Main" className="mx-auto flex max-w-[1800px] items-center justify-between px-5 py-2 md:px-10 md:py-3">
        <AnchorLink href="#top" className="inline-flex min-h-11 items-center font-display text-xl leading-[0.95] tracking-wide whitespace-nowrap text-cream uppercase">
          {site.brand}
        </AnchorLink>
        <ul className="flex gap-1 font-mono text-xs tracking-[0.15em] text-cream uppercase sm:gap-3 md:gap-7">
          {links.map((l) => (
            <li key={l.href} className={[l.href === "#about" || l.href === "#experience" ? "hidden sm:block" : "", l.for ? `for-${l.for}` : ""].join(" ").trim() || undefined}>
              <AnchorLink href={l.href} className="group/link inline-flex min-h-11 min-w-11 items-center justify-center px-1.5">
                <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform group-hover/link:after:scale-x-100">
                  {l.label}
                </span>
              </AnchorLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
