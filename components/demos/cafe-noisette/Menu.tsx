"use client";
/**
 * The menu: category tabs; a beige band with two big white words on each side of a round photo
 * (CAFÉ | CHAUD…); the items of the category on 2 columns (photo, name, price in DH); a pink box
 * for the new drink. Information only: each card opens the item page, nothing can be ordered.
 * Sold-out items (manager view) stay visible, greyed, with a "sold out today" label.
 * The category is kept in the URL (?cat=), so "back" from an item returns to the same tab.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_SLUGS, ITEMS, NEW_ITEM, itemBySlug, type CategorySlug } from "@/lib/demos/cafe-noisette/menu";
import { useMenu } from "@/lib/demos/cafe-noisette/store";
import { Arrow, BASE, Footer, Header, RoundPhoto, useDocTitle, useT } from "./Shared";

const newItem = itemBySlug(NEW_ITEM)!;

export function Menu({ initialCat }: { initialCat: CategorySlug | null }) {
  const { lang, t } = useT();
  const { priceOf, isAvailable } = useMenu();
  useDocTitle(t.meta.menu);
  const [cat, setCat] = useState<CategorySlug>(initialCat ?? CATEGORY_SLUGS[0]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Keep the category in the URL (no new history entry)
  useEffect(() => {
    window.history.replaceState(null, "", `${BASE}/carte?cat=${cat}`);
  }, [cat]);

  /** Tabs pattern: arrows move between tabs (mirrored right to left), Home / End go to the ends. */
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const rtl = lang === "ar";
    const n = CATEGORY_SLUGS.length;
    let j: number | null = null;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) j = (i + 1) % n;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) j = (i - 1 + n) % n;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = n - 1;
    if (j === null) return;
    e.preventDefault();
    setCat(CATEGORY_SLUGS[j]);
    tabs.current[j]?.focus();
  };

  const category = CATEGORIES[cat];
  const bandItem = itemBySlug(category.bandPhoto)!;
  const items = ITEMS.filter((d) => d.category === cat);
  const [w1, w2] = category.band[lang];
  const newSoldOut = !isAvailable(newItem);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 md:px-8">
        <h1 className="mt-5 font-cn-display text-[34px] leading-tight font-semibold md:text-5xl">{t.menu}</h1>

        <div role="tablist" aria-label={t.categories} className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
          {CATEGORY_SLUGS.map((c, i) => {
            const selected = c === cat;
            return (
              <button
                key={c}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`cn-tab-${c}`}
                aria-selected={selected}
                aria-controls="cn-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setCat(c)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-11 shrink-0 rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors ${
                  selected ? "bg-cn-ink text-cn-bg" : "bg-cn-card text-cn-mute ring-1 ring-cn-line hover:text-cn-ink"
                }`}
              >
                {CATEGORIES[c].name[lang]}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id="cn-panel" aria-labelledby={`cn-tab-${cat}`} key={cat} className="cn-fade">
          {/* Beige band: WORD | round photo | WORD */}
          <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 overflow-hidden rounded-[28px] bg-cn-beige px-3 py-6 md:gap-6 md:py-10">
            <span aria-hidden="true" className="cn-band-word text-end">
              {w1}
            </span>
            <RoundPhoto photo={bandItem.photo} lang={lang} sizes="(min-width: 768px) 190px, 27vw" preload className="w-[27vw] max-w-[190px] ring-[5px]" />
            <span aria-hidden="true" className="cn-band-word text-start">
              {w2}
            </span>
          </div>

          <h2 className="sr-only">{category.name[lang]}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {items.map((d, i) => {
              const soldOut = !isAvailable(d);
              return (
                <li key={d.slug}>
                  <Link
                    href={`${BASE}/boisson/${d.slug}`}
                    className="group flex h-full flex-col rounded-[22px] bg-cn-card p-2 shadow-[0_1px_0_rgb(43_29_20/0.05)] ring-1 ring-cn-line transition-transform hover:-translate-y-0.5"
                  >
                    <span className="relative block aspect-square overflow-hidden rounded-2xl bg-cn-bg">
                      <Image
                        src={d.photo.src}
                        alt={d.photo.alt[lang]}
                        fill
                        sizes="(min-width: 768px) 240px, 45vw"
                        loading={i < 4 ? "eager" : "lazy"}
                        className={`object-cover transition-transform duration-500 group-hover:scale-105 ${soldOut ? "opacity-50 grayscale" : ""}`}
                        style={d.photo.focus ? { objectPosition: d.photo.focus } : undefined}
                      />
                      {soldOut && <span className="absolute inset-x-2 bottom-2 rounded-full bg-cn-ink px-2 py-1 text-center text-[11px] font-semibold text-cn-bg">{t.soldOut}</span>}
                    </span>
                    <span className="mt-2.5 block px-1.5 text-[15px] leading-snug font-semibold">{d.name[lang]}</span>
                    <span className={`mt-auto block px-1.5 pt-1 pb-1.5 text-[17px] font-extrabold ${soldOut ? "text-cn-mute line-through" : "text-cn-caramel"}`}>{t.price(priceOf(d))}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* What's new: pink box */}
        <Link
          href={`${BASE}/boisson/${newItem.slug}`}
          className="mt-6 flex items-center gap-4 rounded-[28px] bg-cn-rose p-4 transition-transform hover:-translate-y-0.5"
        >
          <RoundPhoto photo={newItem.photo} lang={lang} sizes="88px" dim={newSoldOut} className="w-[88px] shrink-0 ring-4" />
          <span className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-cn-ink px-2.5 py-0.5 text-[12px] font-bold tracking-[0.08em] text-cn-rose uppercase">{t.newLabel}</span>
            <span className="mt-1.5 block font-cn-display text-[21px] leading-tight font-semibold">{newItem.name[lang]}</span>
            <span className="mt-0.5 block text-[17px] font-extrabold">{newSoldOut ? t.soldOut : t.price(priceOf(newItem))}</span>
          </span>
          <Arrow dir="next" className="shrink-0" />
        </Link>

        <p className="mt-5 text-center text-[13px] text-cn-mute">{t.howToOrder}</p>
      </main>
      <Footer />
    </>
  );
}
