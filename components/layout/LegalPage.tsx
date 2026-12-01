/** Layout of the legal pages: back link, title, readable column of text. */
import Link from "next/link";
import { isTodo } from "@/lib/todo";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main id="main" className="bg-cream px-5 pt-32 pb-24 text-ink md:px-10 md:pt-40">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.15em] uppercase underline-offset-4 hover:underline">
          ← Back to home
        </Link>
        <h1 className="mt-6 font-display text-6xl leading-[0.9] uppercase md:text-8xl">{title}</h1>
        <p className="mt-4 font-mono text-xs tracking-[0.15em] text-ink/65 uppercase">Last updated: {updated}</p>
        <div className="mt-12 space-y-10 text-lg leading-relaxed text-ink/85 [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-ink [&_h2]:uppercase [&_li]:ml-5 [&_li]:list-disc">
          {children}
        </div>
      </div>
    </main>
  );
}

/** A value from data/legal.ts, or a visible placeholder while it is still TODO. */
export function Fill({ value }: { value: string }) {
  return isTodo(value) ? <mark className="bg-accent/20 px-1">[to be completed]</mark> : <>{value}</>;
}
