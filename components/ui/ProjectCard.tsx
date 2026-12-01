/**
 * One project card: number, category, title, description, features, tech tags,
 * the dynamic preview in its browser frame and the rotating badge.
 *
 * With a liveUrl, the whole card, the badge and the "Try it live" button open the site:
 * - in the interactive window (≥ 768 px, and only if the site accepts being framed),
 * - otherwise in a new tab (also with Ctrl/⌘/middle click: these are real links).
 * Badge: "VIEW PROJECT" (client) / "LIVE DEMO" (concept), "COMING SOON" without a URL.
 * Concept projects say so in their category ("… · Concept project").
 */
import type { Project } from "@/data/projects";
import { isTodo } from "@/lib/todo";
import { ProjectPreview } from "./ProjectPreview";
import { RotatingBadge } from "./RotatingBadge";

type Props = {
  project: Project;
  index: number;
  total: number;
  /** The site may be shown in the interactive window (checked at build time). */
  embeddable: boolean;
  playing: boolean;
  live: boolean;
  onOpen: () => void;
  frameRef: React.Ref<HTMLDivElement>;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Name not chosen yet (TODO): first part of the category, e.g. "Car rental platform". */
export const projectTitle = (p: Project) => (isTodo(p.title) ? p.category.split(" · ")[0] : p.title);
/** The site opened on click, or null. */
export const projectLink = (p: Project) => (typeof p.liveUrl === "string" && !isTodo(p.liveUrl) ? p.liveUrl : null);
/** Address bar text: "unitefighterstangier.com", or the path of a demo hosted by the portfolio itself. */
export const addressOf = (url: string | null) => (!url ? "coming soon" : url.startsWith("/") ? url : new URL(url).hostname.replace(/^www\./, ""));

export function ProjectCard({ project, index, total, embeddable, playing, live, onOpen, frameRef }: Props) {
  const title = projectTitle(project);
  const concept = project.type === "concept";
  const link = projectLink(project);
  const badge = !link ? "COMING SOON" : concept ? "LIVE DEMO" : "VIEW PROJECT";

  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // let the browser open a tab
    if (!embeddable || !window.matchMedia("(min-width: 768px)").matches) return; // new tab (target=_blank)
    e.preventDefault();
    onOpen();
  };
  const linkProps = link ? ({ href: link, target: "_blank", rel: "noopener noreferrer", onClick: open } as const) : null;

  return (
    <article
      // .group: hover state shared by the preview, the badge and the cursor ("VIEW")
      // Tablet (768–1023 px): text above, visual below. Desktop (≥ 1024 px): two columns.
      className="project-card group relative grid w-full grid-cols-[minmax(0,1fr)] gap-6 rounded-3xl border border-cream/10 bg-[#111] p-5 will-change-transform md:flex md:h-[86svh] md:flex-col md:p-8 lg:grid lg:grid-cols-[1fr_minmax(0,2fr)] lg:gap-10"
      data-cursor={link ? "view" : undefined}
    >
      {/* The whole card is clickable; keyboard and screen readers use "Try it live" instead */}
      {linkProps && <a {...linkProps} aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-10 rounded-3xl" />}

      <div className="flex flex-col justify-between gap-6 lg:order-1">
        {/* .card-fade elements disappear when the next card covers this one (Work.tsx) */}
        <div className="card-head card-fade flex items-start justify-between gap-4 font-mono text-xs tracking-[0.15em] text-cream/65 uppercase">
          <span className="shrink-0 whitespace-nowrap">
            <span className="text-accent">{pad(index + 1)}</span> / {pad(total)}
          </span>
          <span className="text-end">{project.category}</span>
        </div>

        <div>
          <h3 className="font-display text-5xl leading-[0.95] uppercase md:text-6xl lg:text-[5vw]">{title}</h3>
          <p className="mt-4 max-w-md text-cream/75">{isTodo(project.description) ? "Description coming soon." : project.description}</p>
          {project.features && project.features.length > 0 && (
            <ul className="mt-4 max-w-md space-y-1 text-sm leading-snug text-cream/65" aria-label="Key features">
              {project.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span aria-hidden="true" className="text-accent">
                    —
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          )}
          {project.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
              {project.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-cream/20 px-3 py-1 font-mono text-xs tracking-[0.1em] text-cream/80 uppercase">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="relative md:min-h-0 md:flex-1 lg:order-2 lg:h-full">
        <ProjectPreview project={project} address={addressOf(link)} action={!!link} playing={playing} live={live} frameRef={frameRef} />
        {linkProps && (
          // Sits in the frame's address bar, above the card-wide link
          // Left of the rotating badge, which sits on the frame's top-right corner
          <div className="absolute top-0 right-[46px] z-20 flex h-8 items-center md:right-[72px]">
            <a
              {...linkProps}
              className="rounded-md bg-cream px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.08em] text-ink uppercase transition-colors hover:bg-accent focus-visible:bg-accent"
            >
              Try it live <span aria-hidden="true">↗</span>
              <span className="sr-only"> — {title}</span>
            </a>
          </div>
        )}
        {/* Badge centred on the frame's top-right corner (half outside), above the preview */}
        <div className="card-fade pointer-events-none absolute top-0 right-0 z-30 translate-x-1/2 -translate-y-1/2">
          <div className="scale-[0.7] md:scale-100">
            <RotatingBadge label={badge} />
          </div>
        </div>
      </div>
    </article>
  );
}
