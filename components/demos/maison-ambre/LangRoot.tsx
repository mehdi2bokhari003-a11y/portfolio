"use client";
/** Wraps every Maison Ambre page: language and writing direction (Arabic: right to left). */
import { useEffect } from "react";
import { useLang } from "@/lib/demos/maison-ambre/store";

export function LangRoot({ className, children }: { className: string; children: React.ReactNode }) {
  const lang = useLang();
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return (
    <div lang={lang} dir={dir} className={`${className} min-h-svh bg-ma-bg font-ma-sans text-ma-ivory`}>
      {children}
    </div>
  );
}
