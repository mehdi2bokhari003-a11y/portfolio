"use client";
/**
 * Infinite marquee, two rows in opposite directions.
 * The list is rendered twice side by side; moving the track by -50 % brings
 * the copy exactly where the original was, so the loop is seamless.
 * Hover slows it down (timeScale → SLOW). Static, wrapped list with reduced motion.
 */
import { useRef } from "react";
import { useLang } from "@/components/providers/LangProvider";
import { skills } from "@/data/skills";
import { ui } from "@/data/ui";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

const SECONDS = 40; // time for one full loop (higher = slower)
const SLOW = 0.25; // speed factor while hovered

function Row({ items, reverse }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="marquee-row overflow-hidden py-2" data-reverse={reverse ? "" : undefined}>
      <div className="marquee-track flex w-max motion-reduce:w-auto motion-reduce:flex-wrap">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined} // the duplicate is invisible to screen readers
            className={`flex shrink-0 items-center motion-reduce:flex-wrap ${copy === 1 ? "motion-reduce:hidden" : ""}`}
          >
            {items.map((item) => (
              <li key={item} className="flex items-center font-display text-[13vw] leading-none uppercase md:text-[7vw]">
                <span className="px-[2vw]">{item}</span>
                <span aria-hidden="true" className="text-[0.4em] text-accent">
                  ✦
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function Skills() {
  const t = ui[useLang()].skills;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        const tweens = gsap.utils.toArray<HTMLElement>(".marquee-row", ref.current).map((row) => {
          const track = row.querySelector(".marquee-track");
          const reverse = row.hasAttribute("data-reverse");
          return gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: SECONDS, ease: "none", repeat: -1 });
        });
        const slow = contextSafe!(() => tweens.forEach((t) => gsap.to(t, { timeScale: SLOW, duration: 0.6 })));
        const fast = contextSafe!(() => tweens.forEach((t) => gsap.to(t, { timeScale: 1, duration: 0.6 })));
        const el = ref.current!;
        el.addEventListener("pointerenter", slow);
        el.addEventListener("pointerleave", fast);
        return () => {
          el.removeEventListener("pointerenter", slow);
          el.removeEventListener("pointerleave", fast);
        };
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="skills-title" className="border-y border-cream/10 py-16 md:py-24">
      <div className="mb-10 px-5 md:px-10">
        <p className="sec-num font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
        <h2 id="skills-title" className="mt-3 font-display text-4xl uppercase md:text-5xl">
          {t.title}
        </h2>
      </div>
      <Row items={skills.rowA} />
      <Row items={skills.rowB} reverse />
    </section>
  );
}
