"use client";
/** One dish: large photo, category, name, price, description, sides to choose, three facts, allergy reminder. */
import Link from "next/link";
import { CATEGORIES, dishBySlug } from "@/lib/demos/maison-ambre/menu";
import { useMenu } from "@/lib/demos/maison-ambre/store";
import { Arrow, BASE, DishPhoto, Footer, Header, useDocTitle, useT } from "./Shared";

export function DishPage({ slug, fromGrid }: { slug: string; fromGrid: boolean }) {
  const { lang, t } = useT();
  const { priceOf, isAvailable } = useMenu();
  const dish = dishBySlug(slug)!;
  useDocTitle(`${dish.name[lang]} — Maison Ambre`);

  const back = `${BASE}/carte?cat=${dish.category}${fromGrid ? "&vue=grille" : `&plat=${dish.slug}`}`;
  const soldOut = !isAvailable(dish);
  const facts = [t.prep(dish.minutes), t.serves(dish.serves), dish.tag[lang]];

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <Link href={back} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm text-ma-mute hover:text-ma-ivory">
          <Arrow dir="prev" className="size-4" />
          {t.back}
        </Link>

        <div className="mt-2 md:grid md:grid-cols-2 md:items-center md:gap-14">
          <DishPhoto photo={dish.photo} lang={lang} sizes="(min-width: 768px) 480px, 84vw" preload className="ma-fade mx-auto my-6 w-[84%] max-w-[480px] md:w-full" />

          <div className="ma-fade">
            <p className="text-xs font-semibold tracking-[0.18em] text-ma-amber uppercase">{CATEGORIES[dish.category][lang]}</p>
            <h1 className="mt-2 font-ma-display text-[40px] leading-[1.05] md:text-6xl">{dish.name[lang]}</h1>
            <p className="mt-3 font-ma-display text-3xl text-ma-amber">{t.price(priceOf(dish))}</p>
            {soldOut && (
              <p role="status" className="mt-3 inline-block rounded-full border border-ma-amber/50 px-3 py-1.5 text-sm text-ma-amber">
                {t.soldOut}
              </p>
            )}
            <p className="mt-4 text-[16px] leading-relaxed text-ma-mute">{dish.description[lang]}</p>

            <h2 className="mt-7 text-sm font-semibold tracking-[0.12em] text-ma-ivory uppercase">{dish.category === "boissons" ? t.options : t.sides}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {dish.choices.map((c) => (
                <li key={c.fr} className="rounded-full border border-ma-line bg-ma-card px-3.5 py-2 text-sm">
                  {c[lang]}
                </li>
              ))}
            </ul>

            <ul className="mt-6 grid grid-cols-3 gap-2">
              {facts.map((f) => (
                <li key={f} className="flex min-h-16 items-center justify-center rounded-2xl border border-ma-line bg-ma-card px-2 py-3 text-center text-[13px] leading-snug">
                  {f}
                </li>
              ))}
            </ul>

            <p className="mt-6 flex items-start gap-3 rounded-2xl border border-ma-amber/40 bg-ma-amber/10 px-4 py-3.5 text-[15px]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-ma-amber">
                <path d="M12 8v5M12 16.5v.01M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
              </svg>
              {t.allergy}
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
