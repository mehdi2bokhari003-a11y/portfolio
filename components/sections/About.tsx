"use client";
/**
 * About: the paragraph lights up word by word while scrolling.
 * Each word goes from opacity 0.15 to 1, tied to the scroll position (scrub).
 * Adjust: START/END (when it begins / finishes), STAGGER (gap between words).
 */
import { useRef } from "react";
import { SplitText } from "@/components/ui/SplitText";
import { useLang } from "@/components/providers/LangProvider";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { useMode } from "@/lib/mode";

const START = "top 80%"; // when the top of the text reaches 80 % of the screen height
const END = "bottom 55%"; // fully lit when its bottom reaches 55 %

export function About() {
  const ref = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = ui[lang].about;
  const mode = useMode();
  const facts = [
    // Clients see where I work, recruiters where I live
    { label: t.worksIn, value: site.serviceArea[lang], for: "for-client" },
    { label: t.basedIn, value: site.location[lang], for: "for-recruiter" },
    { label: t.degree, value: `${site.degree[lang]} — ${site.school}, ${site.graduationYear}` },
    { label: t.stack, value: "Next.js · NestJS · PostgreSQL · Prisma / Drizzle · TailwindCSS · JWT · Socket.io" },
    { label: t.status, value: site.openToWork ? t.available : t.unavailable },
  ];

  useGSAP(
    () => {
      // Two paragraphs (client view / recruiter view): only the displayed one is animated.
      // A hidden one (display: none) would count as already reached and fire at once.
      const texts = [...(ref.current?.querySelectorAll<HTMLElement>(".about-text") ?? [])].filter((p) => p.getClientRects().length > 0);
      if (!texts.length) return;
      const mm = gsap.matchMedia();
      // contextSafe of the matchMedia context (not of useGSAP's): the tween created later belongs to
      // it, so a change of the motion preference reverts it cleanly (the outer one made GSAP
      // recurse forever: "Maximum call stack size exceeded")
      mm.add(MQ.motionOk, (_, contextSafe) => {
        texts.forEach((text) => {
          const words = text.querySelectorAll(".split-word");
          if (!words.length) return;
          // The dimmed state (0.15) is applied only when the text reaches the bottom of the
          // screen, not at page load: words far below stay fully readable (and pass contrast audits).
          ScrollTrigger.create({
            trigger: text,
            start: "top bottom",
            once: true,
            // delayedCall(0): not created inside ScrollTrigger's own update (a fast jump past the
            // section, e.g. the "Work" link, made it refresh mid-update: "reading 'end'" error)
            onEnter: contextSafe!(() => {
              gsap.delayedCall(0, () => {
                gsap.fromTo(
                  words,
                  { opacity: 0.15 },
                  { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: text, start: START, end: END, scrub: true } },
                );
              });
            }) as () => void,
          });
        });
      });
    },
    // Rebuilt when the visitor switches between the client and recruiter views
    { scope: ref, dependencies: [mode], revertOnUpdate: true },
  );

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="bg-cream px-5 py-24 text-ink md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <p className="sec-num font-mono text-xs tracking-[0.2em] uppercase">{t.kicker}</p>
          <h2 id="about-title" className="mt-4 font-display text-6xl leading-none uppercase md:text-[4.9vw] 2xl:text-7xl">
            {t.title[0]}
            <span className="text-accent">{t.title[1]}</span>
          </h2>
        </div>

        <div className="md:col-span-9">
          {/* Clients read about the studio, recruiters about the person (lib/mode.ts) */}
          <p className="about-text for-client font-sans text-[1.6rem] leading-[1.3] font-medium tracking-tight md:text-[2.6vw] md:leading-[1.25]">
            <SplitText mode="words" text={t.text} />
          </p>
          <p className="about-text for-recruiter font-sans text-[1.6rem] leading-[1.3] font-medium tracking-tight md:text-[2.6vw] md:leading-[1.25]">
            <SplitText mode="words" text={t.textRecruiter} />
          </p>

          <dl className="mt-16 grid gap-x-10 gap-y-6 border-t border-ink/15 pt-8 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label} className={f.for}>
                <dt className="font-mono text-xs tracking-[0.2em] text-ink/65 uppercase">{f.label}</dt>
                <dd className="mt-1.5 text-lg">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
