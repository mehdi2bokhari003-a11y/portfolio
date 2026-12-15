/** How a project goes: 4 numbered steps (content: data/offers.ts → process). */
import { getOffers } from "@/data/offers";
import { ui } from "@/data/ui";
import type { Lang } from "@/lib/lang";

export function Process({ lang }: { lang: Lang }) {
  const t = ui[lang].process;
  return (
    <section id="process" aria-labelledby="process-title" className="px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1800px]">
        <p className="sec-num font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
        <h2 id="process-title" className="mt-4 font-display text-6xl leading-[0.9] uppercase md:text-8xl">
          {t.title[0]}
          <span className="text-accent">{t.title[1]}</span>
        </h2>
        <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-cream/10 bg-cream/10 md:mt-20 md:grid-cols-2 lg:grid-cols-4">
          {getOffers(lang).process.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-4 bg-ink p-7 md:p-9">
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-3xl uppercase">{step.title}</h3>
              <p className="text-cream/75">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
