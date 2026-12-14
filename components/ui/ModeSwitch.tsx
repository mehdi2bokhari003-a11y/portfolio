"use client";
/**
 * "I'm a client / I'm a recruiter" switch (see lib/mode.ts). After a switch, sections appear
 * or disappear, so ScrollTrigger recomputes every scroll position.
 */
import { ScrollTrigger } from "@/lib/gsap";
import { type Mode, setMode, useMode } from "@/lib/mode";

const OPTIONS: { mode: Mode; label: string }[] = [
  { mode: "client", label: "Client" },
  { mode: "recruiter", label: "Recruiter" },
];

export function ModeSwitch({ className = "" }: { className?: string }) {
  const mode = useMode();
  const pick = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  return (
    <div
      role="group"
      aria-label="Show the site for"
      className={`inline-flex items-center gap-1 rounded-full border border-cream/20 bg-ink/60 p-1 font-mono text-xs tracking-[0.12em] uppercase backdrop-blur ${className}`}
    >
      <span className="px-2.5 text-cream/55">I&apos;m a</span>
      {OPTIONS.map((o) => (
        <button
          key={o.mode}
          type="button"
          aria-pressed={mode === o.mode}
          onClick={() => pick(o.mode)}
          className={`min-h-9 rounded-full px-3.5 uppercase transition-colors ${mode === o.mode ? "bg-cream text-ink" : "text-cream hover:bg-cream/10"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
