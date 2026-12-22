"use client";
/** Pieces shared by the Café Noisette pages: header with the language switch, footer, photos, switch. */
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { NovalineSignature } from "@/components/ui/NovalineSignature";
import { DICTS } from "@/lib/demos/cafe-noisette/i18n";
import type { Lang, Photo } from "@/lib/demos/cafe-noisette/menu";
import { setLang, useLang } from "@/lib/demos/cafe-noisette/store";

export const BASE = "/demos/cafe-noisette";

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
      <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-cn-ink pb-1 font-cn-display text-2xl font-semibold text-cn-bg">
        n
      </span>
      <span aria-hidden="true" className="font-cn-sans text-[15px] font-extrabold tracking-[0.16em] text-cn-ink">
        CAFÉ NOISETTE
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
    <div role="group" aria-label={t.languages} className="flex rounded-full border border-cn-line bg-cn-card p-0.5" dir="ltr">
      {SWITCH.map((s) => (
        <button
          key={s.lang}
          type="button"
          lang={s.lang}
          aria-label={DICTS[s.lang].langName}
          aria-pressed={lang === s.lang}
          onClick={() => setLang(s.lang)}
          className={`grid size-11 place-items-center rounded-full text-[13px] font-semibold transition-colors ${
            lang === s.lang ? "bg-cn-ink text-cn-bg" : "text-cn-mute hover:text-cn-ink"
          } ${s.lang === "ar" ? "font-cn-arabic text-[15px]" : ""}`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 pt-3 md:px-8 md:pt-5">
      <Logo />
      <LangSwitch />
    </header>
  );
}

/** Footer: photo credit (pages with photos), fictional-business notice, studio signature, manager link. */
export function Footer({ photos = true, managerLink = true }: { photos?: boolean; managerLink?: boolean }) {
  const { t } = useT();
  return (
    <footer className="cn-footer mx-auto mt-auto w-full max-w-5xl px-4 pt-14 pb-8 text-center text-xs text-cn-mute md:px-8">
      <div className="border-t border-cn-line pt-4">
        {photos && (
          <p>
            {t.photos}{" "}
            <a href="https://www.pexels.com" target="_blank" rel="noopener" className="inline-flex min-h-11 min-w-11 items-center justify-center underline underline-offset-4 hover:text-cn-ink">
              Pexels
            </a>
          </p>
        )}
        <p className="mt-1 tracking-[0.08em] uppercase">
          © {new Date().getFullYear()} <span dir="ltr">Café Noisette</span> — {t.fictional}
        </p>
        <div className="text-cn-ink">
          <NovalineSignature label={t.madeBy} href="/" />
        </div>
        {managerLink && (
          <Link href={`${BASE}/gerant`} className="mt-3 inline-flex min-h-11 items-center underline-offset-4 hover:text-cn-ink hover:underline">
            {t.manager}
          </Link>
        )}
      </div>
    </footer>
  );
}

/** A photo in a circle, with a soft cream ring. */
export function RoundPhoto({
  photo,
  lang,
  sizes,
  preload = false,
  dim = false,
  className = "",
}: {
  photo: Photo;
  lang: Lang;
  sizes: string;
  preload?: boolean;
  /** Sold out: grey and faded. */
  dim?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-square overflow-hidden rounded-full bg-cn-card ring-[6px] ring-cn-card shadow-[0_18px_40px_-18px_rgb(43_29_20/0.55)] ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt[lang]}
        fill
        sizes={sizes}
        preload={preload}
        className={`object-cover ${dim ? "opacity-50 grayscale" : ""}`}
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
      />
    </div>
  );
}

export function Arrow({ dir: d, className = "" }: { dir: "prev" | "next"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`size-5 rtl:-scale-x-100 ${className}`}>
      {d === "prev" ? <path d="M15 18l-6-6 6-6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}

/** On/off switch (manager view): a real button with role="switch", 44 px tall. */
export function Switch({
  checked,
  onChange,
  label,
  onText,
  offText,
  offTone = "mute",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Accessible name. */
  label: string;
  onText: string;
  offText: string;
  /** Colour of the "off" text: caramel draws the eye (sold out). */
  offTone?: "mute" | "caramel";
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-1 text-sm">
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-cn-caramel" : "bg-[#8F7A68]"}`}>
        <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${checked ? "start-6" : "start-1"}`} />
      </span>
      <span aria-hidden="true" className={`w-[5.5rem] text-start font-medium ${checked ? "text-cn-ink" : offTone === "caramel" ? "text-cn-caramel" : "text-cn-mute"}`}>
        {checked ? onText : offText}
      </span>
    </button>
  );
}
