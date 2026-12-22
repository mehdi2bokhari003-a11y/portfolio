"use client";
/**
 * MY WORK — stacked sticky cards (desktop/tablet ≥ 768 px).
 *
 * Each card wrapper is `position: sticky; top: 0; height: 100svh`.
 * While card N+1 slides up over card N, card N shrinks (scale 1 → SCALE)
 * and fades (opacity 1 → DIM), tied to the scroll (scrub).
 * Under 768 px: no sticky, cards simply fade in and rise a little.
 *
 * Previews: this section decides which card is really visible (video plays) and which
 * card holds the single live iframe. An IntersectionObserver cannot do it here: a sticky
 * card covered by the next one still "intersects" the viewport. So each card's visible
 * band is computed from the cards' positions in the flow, once per frame while scrolling.
 *
 * Filters: one button per category that has at least one project (data/projects.ts),
 * "All" by default. Filtering happens in place (no reload); the card animations are rebuilt
 * for the new list and every scroll position on the page is recomputed.
 * Phone: the buttons sit on one line that scrolls sideways.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { addressOf, ProjectCard, projectLink, projectTitle } from "@/components/ui/ProjectCard";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { useLang } from "@/components/providers/LangProvider";
import { type Category, categories, getProjects } from "@/data/projects";
import { ui } from "@/data/ui";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

const SCALE = 0.9;
const DIM = 0.4;
/** Each sticky card stops a bit lower than the previous one: only its edge shows, never its text. */
const STEP = 12;

type View = { visible: boolean[]; live: number | null };

export function Work({ embeddable }: { embeddable: Record<string, boolean> }) {
  const ref = useRef<HTMLElement>(null);
  const lang = useLang();
  const t = ui[lang].work;
  const all = useMemo(() => getProjects(lang), [lang]);
  const [filter, setFilter] = useState<Category | "all">("all");
  /** Only categories that have a project get a button. */
  const available = useMemo(() => categories.filter((c) => all.some((p) => p.category === c)), [all]);
  const projects = useMemo(() => (filter === "all" ? all : all.filter((p) => p.category === filter)), [all, filter]);
  const list = useRef<HTMLDivElement>(null);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const [view, setView] = useState<View>({ visible: [], live: null });
  const [open, setOpen] = useState<number | null>(null);

  useGSAP(
    () => {
      const wraps = gsap.utils.toArray<HTMLElement>(".card-wrap", ref.current);
      const cards = gsap.utils.toArray<HTMLElement>(".project-card", ref.current);
      const mm = gsap.matchMedia();

      mm.add(MQ.desktop, () => {
        cards.forEach((card, i) => {
          const next = wraps[i + 1];
          if (!next) return; // the last card stays as is
          gsap.to(card, {
            scale: SCALE,
            opacity: DIM,
            ease: "none",
            transformOrigin: "50% 0%",
            scrollTrigger: {
              trigger: next,
              start: "top bottom", // next card starts entering the screen…
              end: "top top", // …until it fully covers this one
              scrub: true,
            },
          });
          // Its header (number + category) and its badge, which sticks out above the card,
          // disappear: stacked cards never show overlapping text
          gsap.to(card.querySelectorAll(".card-fade"), {
            opacity: 0,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
          });
        });
      });

      mm.add(MQ.mobile, () => {
        cards.forEach((card) => {
          gsap.from(card, {
            opacity: 0,
            y: 40,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: card, start: "top 85%", once: true },
          });
        });
      });
    },
    // Rebuilt when the filter changes the list of cards
    { scope: ref, dependencies: [projects], revertOnUpdate: true },
  );

  // Fewer / more cards: the page height changed, so every scroll position below is recomputed
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    frames.current.length = projects.length;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [projects]);

  // Visible band of each card → which videos play, which card gets the live iframe
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const el = list.current;
      if (!el) return;
      const wraps = [...el.children] as HTMLElement[];
      const vh = window.innerHeight;
      const stacked = window.matchMedia("(min-width: 768px)").matches;
      const box = el.getBoundingClientRect();
      const end = box.bottom - parseFloat(getComputedStyle(el).paddingBottom);

      const spans = wraps.map((wrap, i) => {
        if (!stacked) {
          const r = wrap.getBoundingClientRect();
          return [r.top, r.bottom];
        }
        // Sticky: slot k starts at box.top + k·H in the flow, sticks at 0, and is pushed out at the end
        const h = wrap.offsetHeight;
        const top = (k: number) => Math.min(Math.max(box.top + k * h, k * STEP), end - h);
        return [top(i), i < wraps.length - 1 ? Math.min(top(i) + h, top(i + 1)) : top(i) + h]; // covered by the next card
      });
      const shown = spans.map(([t, b]) => Math.max(0, Math.min(b, vh) - Math.max(t, 0)));
      const visible = shown.map((px) => px > Math.min(160, vh * 0.2));

      // One live iframe: the most visible live card, or the closest one less than half a screen away
      let live: number | null = null;
      let best = -Infinity;
      projects.forEach((p, i) => {
        if (p.preview?.kind !== "live" || !spans[i]) return;
        const [t, b] = spans[i];
        const score = shown[i] > 0 ? shown[i] : -(t > vh ? t - vh : -b);
        if (score > -vh / 2 && score > best) {
          best = score;
          live = i;
        }
      });

      setView((prev) => (prev.live === live && prev.visible.join() === visible.join() ? prev : { visible, live }));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [projects]);

  const current = open !== null ? projects[open] : null;
  const currentLink = current ? projectLink(current) : null;

  return (
    <section ref={ref} id="work" aria-labelledby="work-title" className="relative px-5 pt-16 md:px-10 md:pt-40">
      <div className="relative mx-auto max-w-[1800px]">
        <span aria-hidden="true" className="text-outline pointer-events-none absolute -top-[4vw] left-0 font-display text-[18vw] leading-none uppercase select-none">
          {t.backdrop}
        </span>
        <p className="sec-num relative font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
        <h2 id="work-title" className="relative mt-4 font-display text-[18vw] leading-[0.85] uppercase md:text-[12vw]">
          {t.title[0]}
          <span className="text-accent">{t.title[1]}</span>
        </h2>
      </div>

      {available.length > 1 && (
        <div className="relative mx-auto mt-8 max-w-[1800px] md:mt-14">
          {/* Phone: one line that scrolls sideways (py: room for the focus ring) */}
          <div
            role="group"
            aria-label={t.filterLabel}
            className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {(["all", ...available] as const).map((c) => {
              const active = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(c)}
                  className={`min-h-11 shrink-0 rounded-full border px-5 font-mono text-xs tracking-[0.15em] whitespace-nowrap uppercase transition-colors ${active ? "border-accent bg-accent text-ink" : "border-cream/25 text-cream/80 hover:border-cream hover:text-cream"}`}
                >
                  {c === "all" ? t.all : t.categories[c]}
                </button>
              );
            })}
          </div>
          <p role="status" className="sr-only">
            {filter === "all" ? "" : t.count(projects.length)}
          </p>
        </div>
      )}

      <div ref={list} className="mx-auto mt-8 flex max-w-[1800px] flex-col gap-6 pb-24 md:mt-10 md:gap-0 md:pb-[10svh]">
        {projects.map((project, i) => (
          <div key={project.slug} className="card-wrap md:sticky md:top-[var(--stick)] md:flex md:h-[100svh] md:items-center" style={{ "--stick": `${i * STEP}px` } as React.CSSProperties}>
            <ProjectCard
              project={project}
              index={i}
              total={projects.length}
              embeddable={!!embeddable[project.slug]}
              // Nothing plays or loads behind the interactive window
              playing={open === null && !!view.visible[i]}
              live={open === null && view.live === i}
              onOpen={() => setOpen(i)}
              frameRef={(el) => {
                frames.current[i] = el;
              }}
            />
          </div>
        ))}
      </div>

      <ProjectDialog
        project={current}
        title={current ? projectTitle(current) : ""}
        url={currentLink ?? ""}
        address={addressOf(currentLink, t.comingSoon)}
        getOrigin={() => (open !== null ? frames.current[open] : null)}
        onClosed={() => setOpen(null)}
      />
    </section>
  );
}
