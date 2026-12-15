"use client";
/** Gives the page's language to client components: useLang(). Server components receive it as a prop. */
import { createContext, useContext } from "react";
import type { Lang } from "@/lib/lang";

const LangContext = createContext<Lang>("en");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
