/** FAQ: native <details> accordion (keyboard and screen readers for free). Content: data/faq.ts. */
import { faq } from "@/data/faq";
import { ui } from "@/data/ui";
import { type Lang, localize } from "@/lib/lang";
import { isTodo } from "@/lib/todo";

export function Faq({ lang }: { lang: Lang }) {
  const t = ui[lang].faq;
  const items = localize(faq, lang).filter((item) => !isTodo(item.a)); // unanswered questions are not shown
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-cream/10 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1800px] gap-12 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="sec-num font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
          <h2 id="faq-title" className="mt-4 font-display text-6xl leading-[0.9] uppercase md:text-[5.4vw] 2xl:text-8xl">
            {t.title}
            <span className="text-accent">?</span>
          </h2>
        </div>
        <div className="md:col-span-8">
          {items.map((item) => (
            <details key={item.q} className="group border-b border-cream/15 py-2 first:border-t">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-lg font-medium md:text-xl [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden="true" className="font-mono text-2xl text-accent transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-5 text-cream/75">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
