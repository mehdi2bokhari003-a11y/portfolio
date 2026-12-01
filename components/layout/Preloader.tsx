/**
 * Preloader: black screen, name with wide letter spacing, counter 0 → 100, then the curtain lifts.
 *
 * 100 % CSS (see "PRELOADER" in app/globals.css): it starts painting before any
 * JavaScript loads, and the hero is already rendered underneath, so it never
 * delays the page. Shown only on the first visit of the session, thanks to
 * PRELOADER_SCRIPT (inlined in <head>). Hidden with prefers-reduced-motion.
 */
import { site } from "@/data/site";

/** Runs before the first paint: decides whether the preloader is shown. */
export const PRELOADER_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("preloaded")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.preloader="off"}else{sessionStorage.setItem("preloaded","1");d.dataset.preloader="on"}}catch(e){document.documentElement.dataset.preloader="off"}`;

export function Preloader() {
  return (
    <div aria-hidden="true" className="preloader fixed inset-0 z-[100] flex-col justify-between bg-ink p-6 text-cream md:p-10">
      <span className="font-mono text-xs tracking-[0.3em] text-cream/65 uppercase">Portfolio — {site.graduationYear}</span>
      <span className="text-center font-display text-[7vw] leading-none tracking-[0.35em] uppercase md:text-[4.5vw]">
        {site.shortName}
      </span>
      <span className="self-end font-mono text-5xl tabular-nums md:text-7xl">
        <span className="preloader-count" />
        <span className="text-accent">%</span>
      </span>
    </div>
  );
}
