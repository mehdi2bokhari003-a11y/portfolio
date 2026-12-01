"use client";
/**
 * Minimal navbar: hides when scrolling down, comes back when scrolling up.
 * ScrollTrigger tells us the scroll direction (1 = down, -1 = up).
 */
import { useRef } from "react";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { site } from "@/data/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const links = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
] as const;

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
    <header ref={ref} className="fixed inset-x-0 top-0 z-50 mix-blend-difference">
      <nav aria-label="Main" className="mx-auto flex max-w-[1800px] items-center justify-between px-5 py-5 md:px-10">
        <AnchorLink href="#top" className="font-display text-xl tracking-wide text-cream uppercase">
          {site.shortName}
        </AnchorLink>
        <ul className="flex gap-5 font-mono text-xs tracking-[0.15em] text-cream uppercase md:gap-9">
          {links.map((l) => (
            <li key={l.href} className={l.href === "#about" || l.href === "#experience" ? "hidden sm:block" : undefined}>
              <AnchorLink href={l.href} className="relative py-2 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100">
                {l.label}
              </AnchorLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
