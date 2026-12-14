"use client";
/**
 * About: the paragraph lights up word by word while scrolling.
 * Each word goes from opacity 0.15 to 1, tied to the scroll position (scrub).
 * Adjust: START/END (when it begins / finishes), STAGGER (gap between words).
 */
import { useRef } from "react";
import { SplitText } from "@/components/ui/SplitText";
import { site } from "@/data/site";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const START = "top 80%"; // when the top of the text reaches 80 % of the screen height
const END = "bottom 55%"; // fully lit when its bottom reaches 55 %

const TEXT = `I'm ${site.name}, a computer engineer from ENSI Tangier, and ${site.brand} is where I build websites and web apps for businesses. A physiotherapy clinic, a combat sports club and an insurance agency already use them every day. Every project starts with a conversation about your needs and a free mockup, so you see your site before any work begins.`;

const facts = [
  { label: "Based in", value: site.location },
  { label: "Degree", value: `${site.degree} — ${site.school}, ${site.graduationYear}` },
  { label: "Stack", value: "Next.js · NestJS · PostgreSQL · Prisma / Drizzle · TailwindCSS · JWT · Socket.io" },
  { label: "Status", value: site.openToWork ? "Available for new projects" : "Not available" },
];

export function About() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const text = ref.current?.querySelector(".about-text");
      const words = ref.current?.querySelectorAll(".split-word");
      if (!text || !words?.length) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        // The dimmed state (0.15) is applied only when the text reaches the bottom of the
        // screen, not at page load: words far below stay fully readable (and pass contrast audits).
        ScrollTrigger.create({
          trigger: text,
          start: "top bottom",
          once: true,
          // contextSafe: the tween created later is still cleaned up when the component unmounts
          onEnter: contextSafe!(() => {
            gsap.fromTo(
              words,
              { opacity: 0.15 },
              { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: text, start: START, end: END, scrub: true } },
            );
          }),
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="bg-cream px-5 py-24 text-ink md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <p className="sec-num font-mono text-xs tracking-[0.2em] uppercase">About</p>
          <h2 id="about-title" className="mt-4 font-display text-6xl leading-none uppercase md:text-7xl">
            About <span className="text-accent">me</span>
          </h2>
        </div>

        <div className="md:col-span-9">
          <p className="about-text font-sans text-[1.6rem] leading-[1.3] font-medium tracking-tight md:text-[2.6vw] md:leading-[1.25]">
            <SplitText mode="words" text={TEXT} />
          </p>

          <dl className="mt-16 grid gap-x-10 gap-y-6 border-t border-ink/15 pt-8 sm:grid-cols-2">
            {facts.map((f) => (
              <div key={f.label}>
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
