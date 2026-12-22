"use client";
/** Wraps every Café Noisette page: language and writing direction (Arabic: right to left). */
import { useEffect } from "react";
import { useLang } from "@/lib/demos/cafe-noisette/store";

export function LangRoot({ className, children }: { className: string; children: React.ReactNode }) {
  const lang = useLang();
  const dir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return (
    <div lang={lang} dir={dir} className={`${className} flex min-h-svh flex-col bg-cn-bg font-cn-sans text-cn-ink`}>
      {children}
    </div>
  );
}
