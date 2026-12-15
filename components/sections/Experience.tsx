"use client";
/**
 * Experience as a `git log`: a terminal window where each step of the path is a commit
 * (hash, date, conventional-commit message, then a green "+" diff of what it added),
 * newest first, from "HEAD -> main" down to the "Initial commit".
 * The graph line draws itself with the scroll (scaleY 0 → 1, scrub); each commit fades in,
 * then its diff lines one after the other. Ends with `git clone cv.pdf` (the CV download).
 * Shown in the recruiter view (see lib/mode.ts).
 */
import { useRef } from "react";
import { useLang } from "@/components/providers/LangProvider";
import { getExperience } from "@/data/experience";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

export function Experience({ hasCv }: { hasCv: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = ui[lang].experience;
  const experience = getExperience(lang);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOk, () => {
        gsap.fromTo(
          ".gitlog-progress",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: ".gitlog",
              start: "top 70%",
              end: "bottom 70%",
              scrub: true,
            },
          },
        );
        gsap.utils.toArray<HTMLElement>(".gitlog-commit", ref.current).forEach((item) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: item, start: "top 85%", once: true },
          });
          tl.from(item, {
            opacity: 0,
            x: 24,
            duration: 0.6,
            ease: "power3.out",
          });
          const lines = item.querySelectorAll(".gitlog-diff > li");
          if (lines.length)
            tl.from(
              lines,
              {
                opacity: 0,
                x: -8,
                duration: 0.35,
                stagger: 0.12,
                ease: "power2.out",
              },
              "-=0.2",
            );
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="experience" aria-labelledby="experience-title" className="px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="sec-num font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
          <h2 id="experience-title" className="mt-4 font-display text-6xl leading-none uppercase md:text-8xl">
            {t.title[0]}
            <span className="text-accent">{t.title[1]}</span>
          </h2>
          <p className="mt-6 max-w-sm text-cream/70">{t.intro}</p>
        </div>

        <div className="md:col-span-8">
          {/* Terminal window */}
          <div className="overflow-hidden rounded-2xl border border-cream/12 bg-[#111] shadow-[0_30px_80px_rgba(0,0,0,.45)]">
            <div className="flex items-center gap-2 border-b border-cream/10 px-4 py-3">
              <span aria-hidden="true" className="size-3 rounded-full bg-[#ff5f57]" />
              <span aria-hidden="true" className="size-3 rounded-full bg-[#febc2e]" />
              <span aria-hidden="true" className="size-3 rounded-full bg-[#28c840]" />
              <p className="ml-3 truncate font-mono text-xs text-cream/55">~/{site.brand.toLowerCase().replace(/\s+/g, "-")} — git log</p>
            </div>

            <div className="px-4 py-6 font-mono text-[13px] leading-relaxed md:px-7 md:py-8 md:text-sm">
              <p className="m-0 text-cream/55">
                <span className="text-[#28c840]">$</span> git log --stat
              </p>

              <ol className="gitlog relative mt-6 list-none p-0">
                {/* Graph line: grey, and the red one that grows with the scroll */}
                <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-cream/15" />
                <span aria-hidden="true" className="gitlog-progress absolute top-2 bottom-2 left-[5px] w-px origin-top bg-accent" />

                {experience.map((c, i) => (
                  <li key={c.organization} className="gitlog-commit relative pb-9 pl-8 last:pb-1 md:pl-10">
                    <span
                      aria-hidden="true"
                      className={`absolute top-1.5 left-0 size-[11px] rounded-full border-2 border-accent ${i === 0 ? "bg-accent" : "bg-[#111]"}`}
                    />
                    <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[#febc2e]">commit {c.hash}</span>
                      {i === 0 && (
                        <span className="text-[#febc2e]">
                          (<span className="text-[#5ccfe6]">HEAD -&gt; </span>
                          <span className="text-[#28c840]">main</span>)
                        </span>
                      )}
                      {c.kind === "education" && i < experience.length - 1 && <span className="text-[#febc2e]">(tag: v1.0-engineer)</span>}
                    </p>
                    <p className="m-0 text-cream/55">
                      <span className="inline-block w-14">{t.date}</span>
                      {c.period}
                    </p>
                    <p className="m-0 text-cream/55">
                      <span className="inline-block w-14">{t.at}</span>
                      <span className="text-cream/85">{c.organization}</span> · {c.role}
                    </p>
                    <h3 className="m-0 mt-3 font-sans text-lg leading-snug font-semibold tracking-tight text-cream md:text-xl">{c.message}</h3>
                    {c.diff.length > 0 && (
                      <ul className="gitlog-diff mt-3 list-none space-y-1 p-0">
                        {c.diff.map((d) => (
                          <li key={d} className="text-[#7ee787]">
                            <span aria-hidden="true">+ </span>
                            {d}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>

              {hasCv && (
                <p className="m-0 mt-8 flex flex-wrap items-center gap-x-3 gap-y-3 border-t border-cream/10 pt-6">
                  <span className="text-cream/55">
                    <span className="text-[#28c840]">$</span> git clone
                  </span>
                  <a
                    href={site.cv}
                    download
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-ink transition-colors hover:bg-cream"
                  >
                    cv.pdf <span aria-hidden="true">↓</span>
                  </a>
                  <span className="text-cream/45">{t.cvNote}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
