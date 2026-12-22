"use client";
/**
 * The menu. Two views:
 * - tray: the dishes of one category stand in a circle on a round tray seen in perspective,
 *   with the category name very large behind it. Picking a dish turns the tray (shortest way)
 *   until that dish is in front; the photos turn the other way and stay upright (maison-ambre.css).
 *   Below, a card with the dish, arrows and dots. Swipe on the tray to go to the next dish.
 * - grid: black page, gold titles, every category with round photos on 2 columns.
 * Sold-out dishes (manager view) are left out; prices come from the manager's changes.
 * The category, dish and view are kept in the URL (?cat=&plat=&vue=), so "back" from a dish returns here.
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, CATEGORY_SLUGS, DISHES, type CategorySlug, type Dish } from "@/lib/demos/maison-ambre/menu";
import { useMenu } from "@/lib/demos/maison-ambre/store";
import { Arrow, BASE, DishPhoto, Footer, Header, useDocTitle, useT } from "./Shared";

export type View = "plateau" | "grille";
const TILT = 60; // degrees the tray leans back

type Props = { initialCat: CategorySlug | null; initialDish: string | null; initialView: View };

export function Menu({ initialCat, initialDish, initialView }: Props) {
  const { lang, t } = useT();
  const { priceOf, isAvailable } = useMenu();
  useDocTitle(t.meta.menu);

  const [view, setView] = useState<View>(initialView);
  const [cat, setCat] = useState<CategorySlug | null>(initialCat);
  const [sel, setSel] = useState<string | null>(initialDish);
  /** Whole turns added when going round the end of the list, so the tray never spins back the long way. */
  const [laps, setLaps] = useState(0);

  const byCat = useMemo(() => {
    const m = new Map<CategorySlug, Dish[]>();
    for (const c of CATEGORY_SLUGS) {
      const list = DISHES.filter((d) => d.category === c && isAvailable(d));
      if (list.length) m.set(c, list);
    }
    return m;
  }, [isAvailable]);
  const cats = [...byCat.keys()];
  const current: CategorySlug | null = cat && byCat.has(cat) ? cat : (cats[0] ?? null);
  const dishes = current ? byCat.get(current)! : [];
  const found = dishes.findIndex((d) => d.slug === sel);
  const index = found >= 0 ? found : 0;
  const dish = dishes[index];
  const n = dishes.length;
  const step = n ? 360 / n : 0;
  const turn = -(index + laps * n) * step;

  // Keep the state in the URL (no new history entry)
  useEffect(() => {
    const q = new URLSearchParams();
    if (current) q.set("cat", current);
    if (dish && view === "plateau") q.set("plat", dish.slug);
    if (view === "grille") q.set("vue", "grille");
    window.history.replaceState(null, "", `${BASE}/carte?${q}`);
  }, [current, dish, view]);

  const pickCategory = (c: CategorySlug) => {
    setCat(c);
    setSel(null);
    setLaps(0);
  };
  /** Go to dish j, turning the shortest way round. */
  const goTo = (j: number) => {
    const pos = index + laps * n;
    setLaps(Math.round((pos - j) / n));
    setSel(dishes[j].slug);
  };
  const go = (delta: 1 | -1) => {
    const j = index + delta;
    if (j >= n) setLaps(laps + 1);
    if (j < 0) setLaps(laps - 1);
    setSel(dishes[(j + n) % n].slug);
  };

  // Swipe on the tray (left = next dish; mirrored in Arabic)
  const startX = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (startX.current === null || n < 2) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) < 40) return;
    const forward = lang === "ar" ? dx > 0 : dx < 0;
    go(forward ? 1 : -1);
  };

  const toggle = (
    <button
      type="button"
      onClick={() => setView(view === "plateau" ? "grille" : "plateau")}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ma-line bg-ma-card px-3.5 text-[13px] font-medium text-ma-ivory hover:border-ma-amber/60"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="size-4 text-ma-amber">
        {view === "plateau" ? <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /> : <><ellipse cx="12" cy="14" rx="9" ry="5" /><circle cx="12" cy="8" r="3" /></>}
      </svg>
      {view === "plateau" ? t.gridView : t.trayView}
    </button>
  );

  const catName = current ? CATEGORIES[current][lang] : "";
  const href = (d: Dish) => `${BASE}/plat/${d.slug}${view === "grille" ? "?vue=grille" : ""}`;

  if (view === "grille") {
    return (
      <div className="min-h-svh bg-black">
        <Header>{toggle}</Header>
        <main className="mx-auto w-full max-w-6xl px-4 pt-8 md:px-8">
          <h1 className="text-center font-ma-display text-4xl text-ma-amber md:text-5xl">{t.menu}</h1>
          {cats.length === 0 && <p className="mt-10 text-center text-ma-mute">{t.empty}</p>}
          {cats.map((c) => (
            <section key={c} aria-labelledby={`cat-${c}`} className="mt-10">
              <h2 id={`cat-${c}`} className="flex items-center gap-4 font-ma-display text-[28px] text-[#E9B25A] md:text-4xl">
                {CATEGORIES[c][lang]}
                <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#E9B25A]/60 to-transparent rtl:bg-gradient-to-l" />
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-8">
                {byCat.get(c)!.map((d) => (
                  <li key={d.slug}>
                    <Link href={href(d)} className="group block text-center">
                      <DishPhoto photo={d.photo} lang={lang} sizes="(min-width: 768px) 220px, 42vw" glow={false} className="mx-auto w-[88%] transition-transform group-hover:scale-[1.03]" />
                      <span className="mt-3 block font-ma-display text-[19px] leading-tight text-ma-ivory">{d.name[lang]}</span>
                      <span className="mt-1 block text-sm font-semibold text-ma-amber">{t.price(priceOf(d))}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <Header>{toggle}</Header>
      <main className="mx-auto w-full max-w-6xl px-4 md:px-8">
        <h1 className="sr-only">{t.menu}</h1>

        {/* Category tabs */}
        <div role="group" aria-label={t.categories} className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:justify-center md:px-0">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === current}
              onClick={() => pickCategory(c)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors ${
                c === current ? "border-ma-amber bg-ma-amber text-ma-bg" : "border-ma-line bg-ma-card text-ma-mute hover:text-ma-ivory"
              }`}
            >
              {CATEGORIES[c][lang]}
            </button>
          ))}
        </div>

        {!dish ? (
          <p className="mt-16 text-center text-ma-mute">{t.empty}</p>
        ) : (
          <div className="md:mt-4 md:grid md:grid-cols-[1.15fr_1fr] md:items-center md:gap-10">
            {/* The tray */}
            <div
              className="ma-stage relative mx-auto h-[calc(var(--d)*1.02)] w-full select-none [--d:min(80vw,330px)] md:[--d:400px]"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (startX.current = null)}
            >
              <p
                key={`name-${current}-${lang}`}
                aria-hidden="true"
                className={`ma-fade pointer-events-none absolute inset-x-0 top-[4%] text-center font-ma-display leading-[0.9] text-ma-ivory/[0.09] ${
                  catName.length > 10 ? "text-[min(14vw,88px)]" : "text-[min(21vw,140px)]"
                }`}
              >
                {catName}
              </p>
              <div key={current} className="ma-tray-in absolute start-1/2 top-[58%] size-0">
                <div
                  className="ma-tray absolute -top-[calc(var(--d)/2)] -left-[calc(var(--d)/2)] size-[var(--d)]"
                  style={{ transform: `rotateX(${TILT}deg) rotateZ(${turn}deg)` }}
                >
                  {/* tray: dark wood, a warm rim and the glow of the embers */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-ma-amber/25 shadow-[0_0_70px_-10px_rgb(255_120_40/0.55)]"
                    style={{ background: "radial-gradient(circle, #2c1e15 0 60%, #47301e 61% 64%, #21170f 65% 100%)" }}
                  />
                  {dishes.map((d, i) => {
                    const angle = i * step;
                    const active = i === index;
                    return (
                      <div key={d.slug} className="ma-slot absolute top-1/2 left-1/2 size-0" style={{ transform: `rotateZ(${angle}deg) translateY(calc(var(--d) * 0.36))` }}>
                        <button
                          type="button"
                          aria-label={d.name[lang]}
                          aria-current={active || undefined}
                          onClick={() => goTo(i)}
                          className="ma-item absolute -top-[calc(var(--d)*0.3)] -left-[calc(var(--d)*0.15)] size-[calc(var(--d)*0.3)] rounded-full"
                          style={{
                            transform: `rotateZ(${-angle - turn}deg) rotateX(${-TILT}deg) scale(${active ? 1.5 : n > 3 ? 0.8 : 0.9})`,
                            opacity: active ? 1 : 0.6,
                            filter: active ? "none" : "brightness(0.7) saturate(0.85)",
                          }}
                        >
                          <DishPhoto photo={d.photo} lang={lang} sizes="200px" glow={active} preload={i === 0} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* The dish card */}
            <section aria-labelledby="dish-name" className="relative z-10 mx-auto mt-2 max-w-md rounded-3xl border border-ma-line bg-ma-card p-5 md:mt-0">
              <div key={`${dish.slug}-${lang}`} className="ma-fade" aria-live="polite">
                <p className="text-xs font-semibold tracking-[0.18em] text-ma-amber uppercase">
                  <span dir="ltr">
                    {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  </span>{" "}
                  · {catName}
                </p>
                <h2 id="dish-name" className="mt-2 font-ma-display text-[30px] leading-tight">
                  {dish.name[lang]}
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-ma-mute">{dish.description[lang]}</p>
                <p className="mt-3 font-ma-display text-2xl text-ma-amber">{t.price(priceOf(dish))}</p>
              </div>
              <Link href={href(dish)} className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-ma-amber px-6 font-semibold text-ma-bg hover:brightness-110">
                {t.seeDish}
              </Link>
              {n > 1 && (
                <div className="mt-3 flex items-center justify-between">
                  <button type="button" aria-label={t.prev} onClick={() => go(-1)} className="grid size-11 place-items-center rounded-full border border-ma-line text-ma-ivory hover:border-ma-amber/60">
                    <Arrow dir="prev" />
                  </button>
                  <div className="flex">
                    {dishes.map((d, i) => (
                      <button key={d.slug} type="button" aria-label={t.show(d.name[lang])} aria-current={i === index || undefined} onClick={() => goTo(i)} className="grid size-11 place-items-center">
                        <span className={`block h-2 rounded-full transition-all ${i === index ? "w-6 bg-ma-amber" : "w-2 bg-ma-mute/40"}`} />
                      </button>
                    ))}
                  </div>
                  <button type="button" aria-label={t.next} onClick={() => go(1)} className="grid size-11 place-items-center rounded-full border border-ma-line text-ma-ivory hover:border-ma-amber/60">
                    <Arrow dir="next" />
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
