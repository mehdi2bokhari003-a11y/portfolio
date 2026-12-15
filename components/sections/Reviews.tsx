/** Client reviews (content: data/reviews.ts). Not rendered at all while there is none. */
import { reviews } from "@/data/reviews";
import { ui } from "@/data/ui";
import { type Lang, localize } from "@/lib/lang";

export function Reviews({ lang }: { lang: Lang }) {
  if (!reviews.length) return null;
  const t = ui[lang].reviews;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-t border-cream/10 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1800px]">
        <p className="sec-num font-mono text-xs tracking-[0.2em] text-cream/65 uppercase">{t.kicker}</p>
        <h2 id="reviews-title" className="mt-4 font-display text-6xl leading-[0.9] uppercase md:text-8xl">
          {t.title[0]}
          <span className="text-accent">{t.title[1]}</span>
        </h2>
        <ul className={`mt-14 grid gap-5 md:mt-20 ${reviews.length > 1 ? "md:grid-cols-2" : ""} ${reviews.length > 2 ? "lg:grid-cols-3" : ""}`}>
          {localize(reviews, lang).map((r) => (
            <li key={r.name} className="rounded-3xl border border-cream/10 bg-[#111] p-7 md:p-9">
              <figure className="flex h-full flex-col justify-between gap-8">
                <blockquote className={`leading-relaxed text-cream/90 ${reviews.length > 1 ? "text-lg" : "max-w-4xl text-xl md:text-3xl md:leading-snug"}`}>
                  <span aria-hidden="true" className="mb-2 block font-display text-5xl leading-none text-accent">
                    “
                  </span>
                  {r.text}
                </blockquote>
                <figcaption>
                  <span className="block font-semibold">{r.name}</span>
                  <span className="block text-cream/65">{r.role}</span>
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-accent">
                      {t.source} <span aria-hidden="true">&nbsp;↗</span>
                    </a>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
