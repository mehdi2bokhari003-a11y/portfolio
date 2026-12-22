"use client";
/**
 * MY WORK — a carousel: one project at a time, so the section is as tall as a single card.
 *
 * - Previous / next arrows (loop at both ends), one dot per project, ← / → keys anywhere in
 *   the carousel (except inside a card's case-study tabs, which use them for their own tabs).
 * - Phone: swipe sideways (touch / pen). `touch-action: pan-y` keeps vertical scrolling native;
 *   the card follows the finger, and a short or quick swipe goes to the next one. A swipe never
 *   opens the site (the click that ends it is swallowed).
 * - Every card stays in the page (text for search engines), side by side on one track that
 *   slides with a CSS transform. The cards out of view are `inert`: no focus, hidden from
 *   screen readers. All slides share the height of the tallest one: no jump below the section.
 * - Reduced motion: the card changes without sliding.
 *
 * Previews: only the card on screen plays its video, and only while the section itself is
 * visible (IntersectionObserver) and the interactive window is closed. Videos use
 * preload="none": nothing is downloaded for the cards out of view.
 *
 * Filters: one button per category that has at least one project (data/projects.ts),
 * "All" by default. A filter limits the carousel to that category and starts it on its first
 * card; the counter (01 / 08) on each card follows. Phone: the buttons sit on one line that scrolls sideways.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { addressOf, ProjectCard, projectLink, projectTitle } from "@/components/ui/ProjectCard";
import { ProjectDialog } from "@/components/ui/ProjectDialog";
import { useLang } from "@/components/providers/LangProvider";
import { type Category, categories, getProjects } from "@/data/projects";
import { ui } from "@/data/ui";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/** Space between two cards on the track (px). */
const GAP = 24;
/** A swipe longer than this share of the width, or faster than VELOCITY, changes card. */
const DISTANCE = 0.18;
const VELOCITY = 0.45; // px per ms

const pad = (n: number) => String(n).padStart(2, "0");

export function Work({ embeddable }: { embeddable: Record<string, boolean> }) {
  const lang = useLang();
  const t = ui[lang].work;
  const reduced = useReducedMotion();
  const all = useMemo(() => getProjects(lang), [lang]);
  const [filter, setFilter] = useState<Category | "all">("all");
  /** Only categories that have a project get a button. */
  const available = useMemo(() => categories.filter((c) => all.some((p) => p.category === c)), [all]);
  const projects = useMemo(() => (filter === "all" ? all : all.filter((p) => p.category === filter)), [all, filter]);
  const count = projects.length;

  const [index, setIndex] = useState(0);
  const active = Math.min(index, count - 1);
  /** Horizontal offset (px) while a finger drags the track, null otherwise. */
  const [drag, setDrag] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  /** Text read by screen readers after a change made by the visitor (not on load). */
  const [announce, setAnnounce] = useState("");

  const viewport = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const frames = useRef<(HTMLDivElement | null)[]>([]);
  const focusAfter = useRef(false);

  const go = (to: number, { focus = false } = {}) => {
    if (count < 2) return;
    const next = (to + count) % count;
    setIndex(next);
    setAnnounce(t.current(next + 1, count, projectTitle(projects[next])));
    focusAfter.current = focus;
  };

  const choose = (c: Category | "all") => {
    setFilter(c);
    setIndex(0);
    setAnnounce("");
  };

  // Keyboard change: focus would be left in a card that just became inert → move it to the new card
  useEffect(() => {
    if (!focusAfter.current) return;
    focusAfter.current = false;
    slides.current[active]?.focus({ preventScroll: true });
  }, [active]);

  // Is the section on screen? (decides whether the current card's video plays)
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ← / → anywhere in the carousel, except in the case-study tabs (they use these keys)
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if ((e.target as HTMLElement).closest('[role="tablist"], input, textarea, select')) return;
    e.preventDefault();
    const onSlide = !!(e.target as HTMLElement).closest("[data-slide]");
    go(active + (e.key === "ArrowRight" ? 1 : -1), { focus: onSlide });
  };

  // Swipe (touch and pen only: a mouse keeps clicking and selecting text as usual)
  const swipe = useRef<{ id: number; x: number; y: number; t: number; axis: "x" | "y" | null } | null>(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" || count < 2) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, axis: null };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (s.axis === "y") return; // vertical: the page scrolls, the carousel stays
      viewport.current?.setPointerCapture(e.pointerId);
    }
    if (s.axis === "x") setDrag(dx);
  };
  const onPointerEnd = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s || s.id !== e.pointerId) return;
    swipe.current = null;
    if (s.axis !== "x") return;
    const dx = e.clientX - s.x;
    const width = viewport.current?.offsetWidth ?? 1;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - s.t) > VELOCITY;
    setDrag(null);
    if (e.type === "pointerup") swallowClick.current = true;
    if (Math.abs(dx) > width * DISTANCE || (fast && Math.abs(dx) > 30)) go(active + (dx < 0 ? 1 : -1));
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };
  // A tap without a swipe must not leave a swallowed click behind
  useEffect(() => {
    if (drag === null && swallowClick.current) {
      const id = setTimeout(() => (swallowClick.current = false), 400);
      return () => clearTimeout(id);
    }
  }, [drag]);

  const current = open !== null ? projects[open] : null;
  const currentLink = current ? projectLink(current) : null;
  const arrow =
    "grid size-12 shrink-0 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-accent hover:bg-accent hover:text-ink focus-visible:border-accent";

  return (
    <section id="work" aria-labelledby="work-title" className="relative px-5 pt-16 pb-20 md:px-10 md:pt-40 md:pb-28">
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
            className="-mx-5 flex gap-2 overflow-x-auto overscroll-x-contain px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {(["all", ...available] as const).map((c) => {
              const selected = filter === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => choose(c)}
                  className={`min-h-11 shrink-0 rounded-full border px-5 font-mono text-xs tracking-[0.15em] whitespace-nowrap uppercase transition-colors ${selected ? "border-accent bg-accent text-ink" : "border-cream/25 text-cream/80 hover:border-cream hover:text-cream"}`}
                >
                  {c === "all" ? t.all : t.categories[c]}
                </button>
              );
            })}
          </div>
          <p role="status" className="sr-only">
            {filter === "all" ? "" : t.count(count)}
          </p>
        </div>
      )}

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={t.carousel}
        onKeyDown={onKeyDown}
        className="mx-auto mt-6 max-w-[1800px] md:mt-8"
      >
        <div
          ref={viewport}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClickCapture={onClickCapture}
          className="touch-pan-y overflow-hidden"
        >
          <div
            className="flex items-stretch"
            style={{
              gap: GAP,
              transform: `translate3d(calc(${-active * 100}% - ${active * GAP}px + ${drag ?? 0}px), 0, 0)`,
              transition: drag !== null || reduced ? "none" : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            {projects.map((project, i) => (
              <div
                key={project.slug}
                ref={(el) => {
                  slides.current[i] = el;
                }}
                data-slide=""
                role="group"
                aria-roledescription={t.slide}
                aria-label={`${pad(i + 1)} / ${pad(count)} — ${projectTitle(project)}`}
                tabIndex={-1}
                inert={i !== active}
                className="flex w-full shrink-0 outline-none"
              >
                <ProjectCard
                  project={project}
                  index={i}
                  total={count}
                  embeddable={!!embeddable[project.slug]}
                  // Nothing plays or loads behind the interactive window, or off screen
                  playing={open === null && inView && i === active}
                  live={open === null && inView && i === active}
                  nearby={Math.abs(i - active) <= 1 || Math.abs(i - active) === count - 1}
                  onOpen={() => setOpen(i)}
                  frameRef={(el) => {
                    frames.current[i] = el;
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {count > 1 && (
          // Centred, so the floating WhatsApp button (bottom right) never covers an arrow.
          // Phone: arrows + counter on one row, dots on the full width below (8 × 44 px fit in 360 px).
          // Tablet / desktop: one row, ← dots →.
          <div className="mt-4 flex flex-col items-center gap-1 md:mt-6 md:flex-row md:justify-center md:gap-4">
            <div className="flex items-center gap-8 md:contents">
              <button type="button" onClick={() => go(active - 1)} aria-label={t.prev} className={arrow}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
              </button>
              <span aria-hidden="true" className="font-mono text-xs tracking-[0.15em] whitespace-nowrap text-cream/65 md:hidden">
                <span className="text-accent">{pad(active + 1)}</span> / {pad(count)}
              </span>
              <button type="button" onClick={() => go(active + 1)} aria-label={t.next} className={`${arrow} md:order-3`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
            <div className="-mx-5 flex justify-center md:order-2 md:mx-0">
              {projects.map((project, i) => (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={t.goTo(i + 1, projectTitle(project))}
                  aria-current={i === active || undefined}
                  className="group/dot grid size-11 place-items-center"
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-accent" : "w-2 bg-cream/30 group-hover/dot:bg-cream/70"}`}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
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
