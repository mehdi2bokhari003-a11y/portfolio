/**
 * One project card: number, category, title, case study, tech tags,
 * the dynamic preview in its browser frame and the rotating badge.
 *
 * With a liveUrl, the whole card, the badge and the "Try it live" button open the site:
 * - in the interactive window (≥ 768 px, and only if the site accepts being framed),
 * - otherwise in a new tab (also with Ctrl/⌘/middle click: these are real links).
 * Badge: "VIEW PROJECT" (client) / "LIVE DEMO" (concept), "COMING SOON" without a URL,
 * "PRIVATE TOOL" for a client's internal application (never linked).
 * Concept projects say so in their category ("… · Concept project"), and every card has a
 * "Client" / "Demo" pill next to it (project.kind).
 */
import { useLang } from "@/components/providers/LangProvider";
import type { Project } from "@/data/projects";
import { ui } from "@/data/ui";
import { isTodo } from "@/lib/todo";
import { CaseStudy } from "./CaseStudy";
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
  /** This card or a neighbour is on screen in the carousel: load its poster now, not on arrival. */
  nearby?: boolean;
  onOpen: () => void;
  frameRef: React.Ref<HTMLDivElement>;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Name not chosen yet (TODO): first part of the category, e.g. "Car rental platform". */
export const projectTitle = (p: Project) => (isTodo(p.title) ? p.categoryLabel.split(" · ")[0] : p.title);
/** The site opened on click, or null. */
export const projectLink = (p: Project) => (typeof p.liveUrl === "string" && !isTodo(p.liveUrl) ? p.liveUrl : null);
/** Address bar text: "unitefighterstangier.com", or the path of a demo hosted by the portfolio itself. */
export const addressOf = (url: string | null, soon: string) => (!url ? soon : url.startsWith("/") ? url : new URL(url).hostname.replace(/^www\./, ""));

export function ProjectCard({ project, index, total, embeddable, playing, live, nearby = false, onOpen, frameRef }: Props) {
  const t = ui[useLang()].work;
  const title = projectTitle(project);
  const concept = project.kind === "demo";
  const link = projectLink(project);
  const badge = project.internal ? t.badgePrivate : !link ? t.badgeSoon : concept ? t.badgeDemo : t.badgeClient;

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
      // Phone: compact card, the site preview on top. Tablet (768–1023 px): text above, visual below. Desktop (≥ 1024 px): two columns.
      // md:pt-12 / md:pr-12: room for the badge on the frame's corner, so it never sticks out of the card.
      className="project-card group relative grid w-full grid-cols-[minmax(0,1fr)] content-start gap-4 lg:content-stretch rounded-3xl border border-cream/10 bg-[#111] p-5 md:flex md:h-[min(80svh,860px)] md:min-h-[540px] md:flex-col md:gap-6 md:p-8 md:pt-12 md:pr-12 lg:grid lg:grid-cols-[1fr_minmax(0,2fr)] lg:gap-10"
      data-cursor={link ? "view" : undefined}
    >
      {/* The whole card is clickable; keyboard and screen readers use the visible button instead */}
      {linkProps && <a {...linkProps} aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-10 rounded-3xl" />}

      <div className="flex flex-col gap-4 md:justify-between md:gap-6 lg:order-1">
        <div className="card-head flex items-start justify-between gap-4 font-mono text-xs tracking-[0.1em] text-cream/65 uppercase md:tracking-[0.15em]">
          <span className="shrink-0 whitespace-nowrap">
            <span className="text-accent">{pad(index + 1)}</span> / {pad(total)}
          </span>{" "}
          <span className="text-end">
            {/* Real client (solid) or fictitious demo (outlined): different colour and text */}
            <span
              className={`me-2 inline-block rounded-full border px-2 py-0.5 align-[0.1em] text-xs leading-none tracking-[0.12em] ${concept ? "border-dashed border-cream/45 text-cream/80" : "border-cream bg-cream font-bold text-ink"}`}
            >
              {t.kind[project.kind]}
            </span>{" "}
            {project.categoryLabel}
          </span>
        </div>

        <div>
          <h3 className="font-display text-4xl leading-[0.95] uppercase md:text-6xl lg:text-[min(5vw,7svh)]">{title}</h3>
          <CaseStudy project={project} />
          {project.tags.length > 0 && (
            <ul className="mt-6 hidden flex-wrap gap-2 md:flex lg:[@media(max-height:740px)]:hidden lg:max-xl:[@media(max-height:820px)]:hidden" aria-label={t.technologies}>
              {project.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-cream/20 px-3 py-1 font-mono text-xs tracking-[0.1em] text-cream/80 uppercase">
                  {tag}
                </li>
              ))}
            </ul>
          )}
          {(linkProps || project.extraLink) && (
            // Wraps on narrow phones instead of pushing the second button out of the card
            <div className={`mt-4 flex flex-wrap gap-3 md:mt-6 ${project.extraLink ? "" : "md:hidden"}`}>
              {linkProps && (
                // Phone: a real 44 px button (the address-bar button is desktop only)
                <a
                  {...linkProps}
                  className="relative z-20 inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-5 text-sm font-semibold text-ink transition-colors hover:bg-accent md:hidden"
                >
                  {concept ? t.tryDemo : t.viewSite} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> — {title}</span>
                </a>
              )}
              {project.extraLink && (
                <a
                  href={project.extraLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-20 inline-flex min-h-11 items-center gap-2 rounded-full border border-cream/30 px-5 text-sm font-semibold text-cream transition-colors hover:border-accent hover:text-accent"
                >
                  {project.extraLink.label} <span aria-hidden="true">↗</span>
                  <span className="sr-only"> — {title}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="relative max-md:-order-1 md:min-h-0 md:flex-1 lg:order-2 lg:h-full">
        <ProjectPreview project={project} address={addressOf(link, project.internal ? t.privateTool : t.comingSoon)} action={!!link} playing={playing} live={live} nearby={nearby} frameRef={frameRef} />
        {linkProps && (
          // Sits in the frame's address bar, above the card-wide link
          // Left of the rotating badge, which sits on the frame's top-right corner
          <div className="absolute top-0 right-[60px] z-20 hidden h-8 items-center md:flex">
            <a
              {...linkProps}
              className="rounded-md bg-cream px-2.5 py-0.5 font-mono text-xs font-bold tracking-[0.08em] text-ink uppercase transition-colors hover:bg-accent focus-visible:bg-accent"
            >
              {t.tryLive} <span aria-hidden="true">↗</span>
              <span className="sr-only"> — {title}</span>
            </a>
          </div>
        )}
        {/* Badge centred on the frame's top-right corner (half outside), above the preview; hidden on phones */}
        <div className="pointer-events-none absolute top-0 right-0 z-30 hidden translate-x-1/2 -translate-y-1/2 md:block">
          <div className="scale-75">
            <RotatingBadge label={badge} locked={project.internal} />
          </div>
        </div>
      </div>
    </article>
  );
}
