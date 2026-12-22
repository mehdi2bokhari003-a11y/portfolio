"use client";
/** Pieces shared by the Maison Ambre pages: header with the language switch, footer, round dish photo. */
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { NovalineSignature } from "@/components/ui/NovalineSignature";
import { DICTS } from "@/lib/demos/maison-ambre/i18n";
import type { Lang, Photo } from "@/lib/demos/maison-ambre/menu";
import { setLang, useLang } from "@/lib/demos/maison-ambre/store";

export const BASE = "/demos/maison-ambre";

/** Current language and its texts. */
export function useT() {
  const lang = useLang();
  return { lang, t: DICTS[lang] };
}

/** Browser tab title in the current language. */
export function useDocTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export function Logo() {
  const { t } = useT();
  return (
    <Link href={BASE} aria-label={t.home} className="inline-flex min-h-11 items-center gap-2.5" dir="ltr">
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-full border border-ma-amber/70 bg-ma-card font-ma-display text-xl text-ma-amber shadow-[0_0_24px_-6px_rgb(242_140_50/0.7)]">
        A
      </span>
      <span aria-hidden="true" className="font-ma-display text-[17px] tracking-[0.18em] text-ma-ivory">
        MAISON AMBRE
      </span>
    </Link>
  );
}

const SWITCH: { lang: Lang; label: string }[] = [
  { lang: "fr", label: "FR" },
  { lang: "ar", label: "ع" },
  { lang: "en", label: "EN" },
];

export function LangSwitch() {
  const { lang, t } = useT();
  return (
    <div role="group" aria-label={t.languages} className="flex rounded-full border border-ma-line bg-ma-card p-0.5" dir="ltr">
      {SWITCH.map((s) => (
        <button
          key={s.lang}
          type="button"
          lang={s.lang}
          aria-label={DICTS[s.lang].langName}
          aria-pressed={lang === s.lang}
          onClick={() => setLang(s.lang)}
          className={`grid size-11 place-items-center rounded-full text-[13px] font-semibold transition-colors ${
            lang === s.lang ? "bg-ma-amber text-ma-bg" : "text-ma-mute hover:text-ma-ivory"
          } ${s.lang === "ar" ? "font-[family-name:var(--font-kufi)] text-[15px]" : ""}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function Header({ children }: { children?: React.ReactNode }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 pt-3 md:px-8 md:pt-5">
      <Logo />
      <div className="flex items-center gap-2">
        {children}
        <LangSwitch />
      </div>
    </header>
  );
}

/** Footer: photo credit (pages with photos), fictional-business notice, studio signature, manager link. */
export function Footer({ photos = true, managerLink = true }: { photos?: boolean; managerLink?: boolean }) {
  const { t } = useT();
  return (
    <footer className="ma-footer mx-auto mt-14 w-full max-w-6xl border-t border-ma-line px-4 pt-4 pb-8 text-center text-xs text-ma-mute md:px-8">
      {photos && (
        <p>
          {t.photos}{" "}
          <a href="https://www.pexels.com" target="_blank" rel="noopener" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-ma-ivory">
            Pexels
          </a>
        </p>
      )}
      <p className="mt-1 tracking-[0.08em] uppercase">
        © {new Date().getFullYear()} <span dir="ltr">Maison Ambre</span> — {t.fictional}
      </p>
      <div className="text-ma-ivory">
        <NovalineSignature label={t.madeBy} href="/" />
      </div>
      {managerLink && (
        <Link href={`${BASE}/gerant`} className="mt-3 inline-flex min-h-11 items-center text-ma-mute/80 underline-offset-4 hover:text-ma-ivory hover:underline">
          {t.manager}
        </Link>
      )}
    </footer>
  );
}

/** A photo in a circle, with the ember glow behind it. */
export function DishPhoto({
  photo,
  lang,
  sizes,
  glow = true,
  preload = false,
  className = "",
}: {
  photo: Photo;
  lang: Lang;
  sizes: string;
  glow?: boolean;
  preload?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-square ${className}`}>
      {glow && <div aria-hidden="true" className="ma-glow pointer-events-none absolute -inset-[16%] rounded-full" />}
      <div className="relative size-full overflow-hidden rounded-full border border-ma-amber/25 bg-ma-card shadow-[0_18px_40px_-14px_rgb(0_0_0/0.9)]">
        <Image src={photo.src} alt={photo.alt[lang]} fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
    </div>
  );
}

export function Arrow({ dir: d, className = "" }: { dir: "prev" | "next"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`size-5 rtl:-scale-x-100 ${className}`}>
      {d === "prev" ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
    </svg>
  );
}
