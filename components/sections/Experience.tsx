"use client";
/**
 * Experience timeline. The vertical red line "draws" itself with the scroll
 * (scaleY 0 → 1, scrub) and each entry fades in when it reaches the screen.
 */
import { useRef } from "react";
import { experience } from "@/data/experience";
import { gsap, MQ, useGSAP } from "@/lib/gsap";
import { isTodo } from "@/lib/todo";

export function Experience() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        gsap.fromTo(
          ".timeline-progress",
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 60%", scrub: true } },
        );
        gsap.utils.toArray<HTMLElement>(".timeline-item", ref.current).forEach((item) => {
          gsap.from(item, { opacity: 0, x: 30, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 85%", once: true } });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="experience" aria-labelledby="experience-title" className="px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">(06) — Path</p>
          <h2 id="experience-title" className="mt-4 font-display text-6xl leading-none uppercase md:text-8xl">
            Experi<span className="text-accent">ence</span>
          </h2>
        </div>

        <ol className="timeline relative md:col-span-8">
          {/* Static gray line + red line that grows with the scroll */}
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-cream/15" />
          <span aria-hidden="true" className="timeline-progress absolute top-2 bottom-2 left-[5px] w-px origin-top bg-accent" />

          {experience.map((item) => (
            <li key={item.organization} className="timeline-item relative grid gap-2 pb-14 pl-10 last:pb-0 md:grid-cols-[180px_1fr] md:gap-8">
              <span aria-hidden="true" className="absolute top-2 left-0 size-[11px] rounded-full border-2 border-accent bg-ink" />
              <p className="font-mono text-sm text-cream/65">{item.period}</p>
              <div>
                <h3 className="font-display text-3xl uppercase md:text-4xl">{item.organization}</h3>
                <p className="mt-1 text-lg text-cream/85">{item.role}</p>
                {!isTodo(item.description) && <p className="mt-3 max-w-xl text-cream/75">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
