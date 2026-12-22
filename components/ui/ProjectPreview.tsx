"use client";
/**
 * Dynamic visual of a project card, inside a browser frame (3 dots + URL).
 *
 * - preview.kind "video": muted looping video. Nothing is downloaded until the card is
 *   on screen (`playing`, decided by Work), and it pauses as soon as it is not.
 *   Under 768 px: the phone file, the same recording 720 px wide (the whole page, lighter).
 * - preview.kind "live": the real site in an <iframe> rendered at 1440×900 and scaled down
 *   to fill the frame (ResizeObserver). Mounted only while `live` is true (Work allows one
 *   at a time), unmounted otherwise. Never interactive: no pointer events, no focus, hidden
 *   from screen readers, so the wheel always scrolls the page.
 * - no preview: the static image, or the striped "Visual coming soon" placeholder.
 *
 * The poster / placeholder stays underneath until the video or the iframe is ready (no white flash).
 * Reduced motion: poster only (no autoplay, no live iframe).
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/providers/LangProvider";
import type { Project } from "@/data/projects";
import { ui } from "@/data/ui";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { isTodo } from "@/lib/todo";

const LIVE_WIDTH = 1440; // width the live site is rendered at before scaling down

type Props = {
  project: Project;
  /** Leave room on the right of the address bar for the "Try it live" button. */
  action?: boolean;
  /** Text shown in the address bar. */
  address: string;
  /** Card visible on screen: the video plays. */
  playing: boolean;
  /** This card holds the section's single live iframe. */
  live: boolean;
  /** On screen or next to it in the carousel: posters load eagerly (no empty frame while sliding). */
  nearby?: boolean;
  frameRef?: React.Ref<HTMLDivElement>;
};

export function ProjectPreview({ project, address, action = false, playing, live, nearby = false, frameRef }: Props) {
  const loading = nearby ? "eager" : "lazy";
  const t = ui[useLang()].work;
  const { preview } = project;

  return (
    <div
      ref={frameRef}
      // Phone: the visual area is exactly 16:10, the shape of the recordings: the whole page shows, nothing cropped.
      // Tablet / desktop: fills the card.
      className="relative flex flex-col overflow-hidden rounded-2xl border border-cream/10 bg-[#161616] md:h-full"
    >
      <BrowserBar address={address} action={action} />
      {/* Grayscale by default, color when the card is hovered (always color on touch screens) */}
      <div className="relative min-h-0 grayscale max-md:aspect-[16/10] md:flex-1 transition-[filter] duration-700 group-hover:grayscale-0 [@media(hover:none)]:grayscale-0">
        {preview?.kind === "video" ? (
          <VideoPreview preview={preview} playing={playing} loading={loading} />
        ) : preview?.kind === "live" ? (
          <LivePreview url={preview.url} poster={preview.poster} live={live} />
        ) : isTodo(project.image) ? (
          <Placeholder label={t.visualSoon} />
        ) : (
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            loading={loading}
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="object-cover object-left-top"
          />
        )}
      </div>
      {project.note && (
        <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-xs tracking-[0.12em] text-cream uppercase backdrop-blur">
          {project.note}
        </span>
      )}
    </div>
  );
}

function BrowserBar({ address, action }: { address: string; action: boolean }) {
  return (
    // Right padding (tablet / desktop): room for the "Try it live" button and the corner badge
    <div className={`flex h-8 shrink-0 items-center gap-1.5 border-b border-cream/10 bg-[#1b1b1b] ps-3 pe-3 ${action ? "md:pe-[170px]" : "md:pe-16"}`}>
      <span aria-hidden="true" className="size-2.5 rounded-full bg-cream/20" />
      <span aria-hidden="true" className="size-2.5 rounded-full bg-cream/20" />
      <span aria-hidden="true" className="size-2.5 rounded-full bg-cream/20" />
      <span className="mx-auto min-w-0 truncate rounded-md bg-ink/60 px-3 py-0.5 font-mono text-xs tracking-wide text-cream/65">
        {address}
      </span>
    </div>
  );
}

export function Placeholder({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,#151515_0_14px,#1b1b1b_14px_28px)] font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">
      {label}
    </div>
  );
}

function VideoPreview({
  preview,
  playing,
  loading,
}: {
  preview: Extract<NonNullable<Project["preview"]>, { kind: "video" }>;
  playing: boolean;
  loading: "eager" | "lazy";
}) {
  const reduced = useReducedMotion();
  const phone = useMediaQuery("(max-width: 767px)");
  // Eager only once the screen size is known (never in the server HTML), and only for the poster
  // that is displayed: an eager image is downloaded even when hidden by CSS.
  const client = useMediaQuery("(min-width: 0px)", false);
  const eager = (forPhone: boolean) => (client && loading === "eager" && phone === forPhone ? "eager" : "lazy");
  const source = phone && preview.phone ? preview.phone : preview.desktop;
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState<string | null>(null); // which source has a frame on screen

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (!playing) {
      el.pause();
      return;
    }
    // play() starts the download (preload="none"). If the browser blocks autoplay
    // (some browsers / extensions block even muted videos), retry on the first click or key press.
    const retry = () => el.play().catch(() => {});
    el.play().catch(() => {
      window.addEventListener("pointerdown", retry, { once: true });
      window.addEventListener("keydown", retry, { once: true });
    });
    return () => {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
    };
  }, [playing, source]);

  return (
    <>
      {/* Poster picked in CSS (not JS) so that only the one on screen is downloaded */}
      <Image
        src={preview.desktop.poster}
        alt=""
        fill
        loading={preview.phone ? eager(false) : loading}
        sizes="(min-width: 1024px) 62vw, 100vw"
        className={`object-cover object-left-top ${preview.phone ? "max-md:hidden" : ""}`}
      />
      {preview.phone && <Image src={preview.phone.poster} alt="" fill loading={eager(true)} sizes="100vw" className="object-cover object-left-top md:hidden" />}
      {!reduced && (
        <video
          key={source.mp4} // new element when switching desktop ↔ phone
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setReady(source.mp4)}
          className={`absolute inset-0 size-full object-cover object-left-top transition-opacity duration-500 ${ready === source.mp4 ? "opacity-100" : "opacity-0"}`}
        >
          <source src={source.webm} type="video/webm" />
          <source src={source.mp4} type="video/mp4" />
        </video>
      )}
    </>
  );
}

function LivePreview({ url, poster, live }: { url: string; poster?: string; live: boolean }) {
  const t = ui[useLang()].work;
  const reduced = useReducedMotion();
  const phone = useMediaQuery("(max-width: 767px)"); // phones get the poster only, never the live iframe
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      {poster ? (
        <Image src={poster} alt="" fill sizes="(min-width: 1024px) 62vw, 100vw" className="object-cover object-left-top" />
      ) : (
        <Placeholder label={t.livePreview} />
      )}
      {/* Unmounted when not live: the page is unloaded and its ready state starts over */}
      {live && !reduced && !phone && size.w > 0 && <ScaledFrame url={url} width={size.w} height={size.h} />}
    </div>
  );
}

function ScaledFrame({ url, width, height }: { url: string; width: number; height: number }) {
  const [ready, setReady] = useState(false);
  const scale = width / LIVE_WIDTH;
  return (
    <iframe
      src={url}
      title=""
      aria-hidden="true"
      tabIndex={-1}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin"
      referrerPolicy="strict-origin-when-cross-origin"
      onLoad={() => setReady(true)}
      style={{ width: LIVE_WIDTH, height: height / scale, transform: `scale(${scale})` }}
      className={`pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-transparent transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
