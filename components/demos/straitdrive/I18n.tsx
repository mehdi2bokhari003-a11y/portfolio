"use client";
/**
 * Language of the StraitDrive demo: French by default; the FR/EN button switches and remembers it.
 * ?lang=en|fr in the URL forces the language on load (portfolio preview) without being remembered.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DICTS, type Dict, type Lang } from "@/lib/demos/straitdrive/i18n";

const KEY = "sd-lang";
type Ctx = { lang: Lang; t: Dict; toggle: () => void };
const I18nContext = createContext<Ctx>({ lang: "fr", t: DICTS.fr, toggle: () => {} });

export const useI18n = () => useContext(I18nContext);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("lang");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch {}
    const pick: Lang | null = param === "en" || param === "fr" ? param : saved === "en" ? "en" : null;
    if (pick && pick !== "fr") queueMicrotask(() => setLang(pick));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = DICTS[lang].meta.title;
  }, [lang]);

  const toggle = useCallback(() => {
    setLang((l) => {
      const next = l === "fr" ? "en" : "fr";
      try {
        localStorage.setItem(KEY, next);
      } catch {}
      return next;
    });
  }, []);

  return <I18nContext.Provider value={{ lang, t: DICTS[lang], toggle }}>{children}</I18nContext.Provider>;
}
