"use client";
/**
 * One drink (or breakfast item): large photo, category, name, price, description, a dark box with what
 * is in the glass, the sizes S / M / L with their price (when the drink has some) and, for milk drinks,
 * the reminder about oat or lactose-free milk (if the manager offers them). Everything is information:
 * nothing can be selected or ordered.
 */
import Link from "next/link";
import { CATEGORIES, itemBySlug } from "@/lib/demos/cafe-noisette/menu";
import { useMenu } from "@/lib/demos/cafe-noisette/store";
import { Arrow, BASE, Footer, Header, RoundPhoto, useDocTitle, useT } from "./Shared";

export function ItemPage({ slug }: { slug: string }) {
  const { lang, t } = useT();
  const { priceOf, isAvailable, options } = useMenu();
  const item = itemBySlug(slug)!;
  useDocTitle(`${item.name[lang]} — Café Noisette`);

  const price = priceOf(item);
  const soldOut = !isAvailable(item);
  const milkNote = item.milk ? t.milkNote(options.oatMilk, options.lactoseFree) : null;

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 md:px-8">
        <Link href={`${BASE}/carte?cat=${item.category}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-cn-mute hover:text-cn-ink">
          <Arrow dir="prev" className="size-4" />
          {t.back}
        </Link>

        <div className="mt-1 md:grid md:grid-cols-2 md:items-center md:gap-14">
          <RoundPhoto photo={item.photo} lang={lang} sizes="(min-width: 768px) 460px, 82vw" preload dim={soldOut} className="cn-fade mx-auto my-6 w-[82%] max-w-[460px] md:w-full" />

          <div className="cn-fade">
            <p className="text-[13px] font-semibold tracking-[0.14em] text-cn-caramel uppercase">{CATEGORIES[item.category].name[lang]}</p>
            <h1 className="mt-1.5 font-cn-display text-[40px] leading-[1.05] font-semibold md:text-6xl">{item.name[lang]}</h1>
            <p className={`mt-2 text-[30px] font-extrabold ${soldOut ? "text-cn-mute line-through" : "text-cn-caramel"}`}>{t.price(price)}</p>
            {soldOut && (
              <p className="mt-2 inline-block rounded-full bg-cn-ink px-3 py-1.5 text-sm font-semibold text-cn-bg">{t.soldOut}</p>
            )}
            <p className="mt-4 text-[16px] leading-relaxed text-cn-mute">{item.description[lang]}</p>

            <section aria-labelledby="cn-ingredients" className="mt-6 rounded-[26px] bg-cn-ink p-5 text-cn-bg">
              <h2 id="cn-ingredients" className="font-cn-display text-xl font-semibold">
                {item.kind === "drink" ? t.inGlass : t.onPlate}
              </h2>
              <ul className="mt-3 grid gap-2">
                {item.ingredients.map((ing) => (
                  <li key={ing.fr} className="flex items-center gap-3 text-[15px]">
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#F3C9A4]" />
                    {ing[lang]}
                  </li>
                ))}
              </ul>
            </section>

            {item.sizes && (
              <section aria-labelledby="cn-sizes" className="mt-6">
                <h2 id="cn-sizes" className="text-[13px] font-semibold tracking-[0.14em] text-cn-ink uppercase">
                  {t.sizes}
                </h2>
                <ul className="mt-3 grid grid-cols-3 gap-2">
                  {item.sizes.map((s) => (
                    <li key={s.label} className="flex flex-col items-center rounded-2xl bg-cn-card px-2 py-3 ring-1 ring-cn-line">
                      <span className="text-2xl font-extrabold" aria-hidden="true">
                        {s.label}
                      </span>
                      <span className="sr-only">{t.sizeName[s.label]}</span>
                      <span className="mt-0.5 text-[15px] font-semibold text-cn-caramel">{t.price(price + s.extra)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {milkNote && (
              <p className="mt-6 flex items-start gap-3 rounded-2xl bg-cn-card px-4 py-3.5 text-[15px] ring-1 ring-cn-line">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-cn-caramel">
                  <path d="M8 2h8M9 2v3.5L7 9v11a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9l-2-3.5V2M7 13h10" />
                </svg>
                {milkNote}
              </p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
