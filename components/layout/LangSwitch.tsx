"use client";
/**
 * FR / EN button: opens the same page in the other language, at the section being read.
 * A real link (it works without JavaScript and Google follows it).
 */
import { usePathname } from "next/navigation";
import { useLang } from "@/components/providers/LangProvider";
import { ui } from "@/data/ui";
import { translatedPath } from "@/lib/lang";

/** The section around the middle of the screen, as "#id" ("" at the top of the page). */
function currentSection() {
  const middle = window.innerHeight / 2;
  for (const el of document.querySelectorAll<HTMLElement>("main section[id]")) {
    const r = el.getBoundingClientRect();
    if (r.height && r.top <= middle && r.bottom > middle) return el.id === "top" ? "" : `#${el.id}`;
  }
  return "";
}

export function LangSwitch() {
  const lang = useLang();
  const other = lang === "en" ? "fr" : "en";
  const href = translatedPath(usePathname(), other);
  const t = ui[lang].switchLang;
  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      aria-label={t.label}
      title={t.label}
      onClick={(e) => {
        e.currentTarget.href = href + currentSection();
      }}
      className="group/lang inline-flex min-h-11 min-w-11 items-center justify-center"
    >
      <span className="inline-flex min-h-8 items-center rounded-full border border-cream/35 px-3 transition-colors group-hover/lang:bg-cream group-hover/lang:text-ink">{t.short}</span>
    </a>
  );
}
