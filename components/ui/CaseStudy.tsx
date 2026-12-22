"use client";
/**
 * Case study of a project, right under its name: three tabs (need, what I built, result).
 * The three panels share the same grid cell: the card never changes height when switching,
 * and all the text stays in the page for search engines.
 * Keyboard: ← / → (and Home / End) move between tabs.
 */
import { useId, useRef, useState } from "react";
import { useLang } from "@/components/providers/LangProvider";
import type { Project } from "@/data/projects";
import { ui } from "@/data/ui";

export function CaseStudy({ project }: { project: Project }) {
  const t = ui[useLang()].caseStudy;
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const concept = project.kind === "demo";
  const { need, built, result } = project.caseStudy;

  const panels = [
    { label: concept ? t.brief : t.need, content: <p>{need}</p> },
    {
      label: t.built,
      content: (
        <ul className="space-y-1.5">
          {built.map((line) => (
            <li key={line} className="flex gap-2">
              <span aria-hidden="true" className="text-accent">
                —
              </span>
              {line}
            </li>
          ))}
        </ul>
      ),
    },
    { label: concept ? t.shows : t.result, content: <p>{result}</p> },
  ];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = panels.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1) : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    // z-20 and data-cursor: above the card-wide link, so a click here switches tabs instead of opening the site
    <div className="relative z-20 mt-4 max-w-md cursor-auto md:mt-5" data-cursor="">
      <p id={`${id}-title`} className="font-mono text-xs tracking-[0.15em] text-accent uppercase">
        {t.title}
        <span className="sr-only"> — {project.title}</span>
      </p>
      <div role="tablist" aria-labelledby={`${id}-title`} onKeyDown={onKeyDown} className="mt-1 flex gap-4 border-b border-cream/15">
        {panels.map((p, i) => (
          <button
            key={p.label}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`-mb-px min-h-11 min-w-11 cursor-pointer border-b-2 text-left text-sm leading-tight font-semibold transition-colors ${active === i ? "border-accent text-cream" : "border-transparent text-cream/60 hover:text-cream"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div className="mt-3 grid text-sm leading-snug text-cream/75 md:text-[15px]">
        {panels.map((p, i) => (
          <div
            key={p.label}
            role="tabpanel"
            id={`${id}-panel-${i}`}
            aria-labelledby={`${id}-tab-${i}`}
            className={`col-start-1 row-start-1 transition-opacity duration-300 ${active === i ? "opacity-100" : "invisible opacity-0"}`}
          >
            {p.content}
          </div>
        ))}
      </div>
    </div>
  );
}
