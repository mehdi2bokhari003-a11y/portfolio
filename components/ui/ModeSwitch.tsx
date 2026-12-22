"use client";
/**
 * "I'm a client / I'm a recruiter" switch (see lib/mode.ts). After a switch, sections appear
 * or disappear, so ScrollTrigger recomputes every scroll position.
 */
import { useLang } from "@/components/providers/LangProvider";
import { ui } from "@/data/ui";
import { ScrollTrigger } from "@/lib/gsap";
import { type Mode, setMode, useMode } from "@/lib/mode";

const OPTIONS: Mode[] = ["client", "recruiter"];

export function ModeSwitch({ className = "" }: { className?: string }) {
  const mode = useMode();
  const t = ui[useLang()].mode;
  const pick = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  return (
    <div
      role="group"
      aria-label={t.label}
      className={`inline-flex items-center gap-1 rounded-full border border-cream/20 bg-ink/60 p-1 font-mono text-xs tracking-[0.12em] uppercase backdrop-blur ${className}`}
    >
      <span className="px-2.5 text-cream/55">{t.intro}</span>
      {OPTIONS.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={mode === o}
          onClick={() => pick(o)}
          className={`min-h-11 rounded-full px-3.5 uppercase md:min-h-9 transition-colors ${mode === o ? "bg-cream text-ink" : "text-cream hover:bg-cream/10"}`}
        >
          {t[o]}
        </button>
      ))}
    </div>
  );
}
