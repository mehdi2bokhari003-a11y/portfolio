"use client";
/**
 * Interactive window: the real site in a full-screen <dialog>, clickable and scrollable.
 *
 * - Native modal <dialog> (showModal): the rest of the page is inert, focus stays inside,
 *   Escape closes (intercepted so that closing is animated too).
 * - FLIP: the panel starts exactly over the card's browser frame (First), is laid out
 *   full screen (Last), and GSAP animates the inverted transform back to none (Play).
 *   Closing runs the same tween backwards, to the frame's current position.
 * - While open: Lenis stopped, page scroll locked, ScrollTrigger no longer refreshes on resize;
 *   on close everything is restored and the page is put back at the exact same scroll position.
 * - Reduced motion: no FLIP, the window simply appears / disappears.
 */
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLang } from "@/components/providers/LangProvider";
import type { Project } from "@/data/projects";
import { ui } from "@/data/ui";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { isTodo } from "@/lib/todo";
import { Placeholder } from "./ProjectPreview";

const FROZEN_EVENTS = "DOMContentLoaded,load"; // no "resize": ScrollTrigger stays as is while open
const DEFAULT_EVENTS = "visibilitychange,DOMContentLoaded,load,resize"; // GSAP default
const DURATION = 0.7;

type Props = {
  /** The project shown, or null when closed. */
  project: Project | null;
  title: string;
  url: string;
  address: string;
  /** The card's browser frame the window grows from / shrinks back to. */
  getOrigin: () => HTMLElement | null;
  onClosed: () => void;
};

export function ProjectDialog({ project, title, url, address, getOrigin, onClosed }: Props) {
  const t = ui[useLang()].work;
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const chrome = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const scrollY = useRef(0);
  const state = useRef<"closed" | "open" | "closing">("closed");

  /** Transform that puts the full-screen panel exactly over the card's frame. */
  const overFrame = (origin: HTMLElement) => {
    const r = origin.getBoundingClientRect();
    return { x: r.left, y: r.top, scaleX: r.width / innerWidth, scaleY: r.height / innerHeight };
  };

  useLayoutEffect(() => {
    if (!project || state.current !== "closed") return;
    state.current = "open";
    scrollY.current = window.scrollY;
    lenis?.stop();
    ScrollTrigger.config({ autoRefreshEvents: FROZEN_EVENTS });
    document.documentElement.classList.add("dialog-open");
    dialog.current!.showModal();
    closeButton.current?.focus();

    const origin = getOrigin();
    if (reduced || !origin) return;
    gsap.fromTo(panel.current, overFrame(origin), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: DURATION, ease: "power3.inOut" });
    gsap.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: DURATION * 0.7 });
    gsap.fromTo(chrome.current, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: DURATION * 0.75 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per opening
  }, [project]);

  /** Restores the page exactly as it was. Safe to call twice. */
  const finish = () => {
    if (state.current === "closed") return;
    state.current = "closed";
    if (dialog.current?.open) dialog.current.close();
    // Back to the card's visible trigger (not the card-wide link, hidden from keyboard users)
    if (document.activeElement?.getAttribute("tabindex") === "-1" || document.activeElement === document.body) {
      getOrigin()?.closest(".project-card")?.querySelector<HTMLElement>('a[href]:not([tabindex="-1"])')?.focus({ preventScroll: true });
    }
    gsap.killTweensOf([panel.current, shade.current, chrome.current]);
    document.documentElement.classList.remove("dialog-open");
    window.scrollTo(0, scrollY.current);
    lenis?.start();
    lenis?.scrollTo(scrollY.current, { immediate: true, force: true });
    ScrollTrigger.config({ autoRefreshEvents: DEFAULT_EVENTS });
    onClosed();
  };

  const close = () => {
    if (state.current !== "open") return;
    const origin = getOrigin();
    if (reduced || !origin) return finish();
    state.current = "closing";
    gsap
      .timeline({ onComplete: finish })
      .to(chrome.current, { opacity: 0, duration: 0.15 }, 0)
      .to(panel.current, { ...overFrame(origin), duration: DURATION * 0.85, ease: "power3.inOut" }, 0)
      .to(shade.current, { opacity: 0, duration: DURATION * 0.6 }, 0.15);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-dialog-title"
      onCancel={(e) => {
        e.preventDefault(); // Escape: animated close instead of the instant native one
        close();
      }}
      onClose={finish} // closed by the browser in any other way
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-cream backdrop:bg-transparent"
    >
      {project && (
        <>
          <div ref={shade} aria-hidden="true" className="absolute inset-0 bg-ink/85" />
          <div ref={panel} className="absolute inset-0 flex origin-top-left flex-col overflow-hidden bg-[#161616] will-change-transform">
            <div className="flex h-14 shrink-0 items-center border-b border-cream/10 bg-[#1b1b1b] px-4 md:px-6">
              <div ref={chrome} className="flex w-full min-w-0 items-center gap-4">
                <span aria-hidden="true" className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-cream/20" />
                  <span className="size-2.5 rounded-full bg-cream/20" />
                  <span className="size-2.5 rounded-full bg-cream/20" />
                </span>
                <h2 id="project-dialog-title" className="truncate font-display text-xl leading-none uppercase">
                  {title}
                </h2>
                <span className="hidden min-w-0 truncate rounded-md bg-ink/60 px-3 py-1 font-mono text-xs tracking-wide text-cream/65 lg:block">
                  {address}
                </span>
                <div className="ms-auto flex shrink-0 gap-2">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-cream/30 px-4 py-2 font-mono text-xs tracking-[0.1em] uppercase transition-colors hover:border-cream"
                  >
                    {t.openTab} ↗
                  </a>
                  <button
                    ref={closeButton}
                    type="button"
                    onClick={close}
                    className="rounded-full bg-cream px-4 py-2 font-mono text-xs font-bold tracking-[0.1em] text-ink uppercase transition-colors hover:bg-accent"
                  >
                    {t.close} ✕
                  </button>
                </div>
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              <LiveSite key={project.slug} project={project} url={url} title={title} />
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}

/** The real site, interactive. The poster stays underneath until it has loaded. */
function LiveSite({ project, url, title }: { project: Project; url: string; title: string }) {
  const t = ui[useLang()].work;
  const [ready, setReady] = useState(false);
  const poster =
    project.preview?.kind === "video"
      ? project.preview.desktop.poster
      : project.preview?.kind === "live"
        ? project.preview.poster
        : !isTodo(project.image)
          ? project.image.src
          : undefined;

  return (
    <>
      {poster ? <Image src={poster} alt="" fill sizes="100vw" className="object-cover object-left-top" /> : <Placeholder label={t.loading} />}
      <iframe
        src={url}
        title={`${title} — ${t.liveSite}`}
        // No top navigation: the embedded site cannot take over the portfolio's tab
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setReady(true)}
        className={`absolute inset-0 size-full border-0 bg-transparent transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
}
