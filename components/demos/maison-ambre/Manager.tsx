"use client";
/**
 * Manager view (not linked from the guest navigation): change a price, mark a dish sold out, save.
 * DEMO MODE: saved in this browser (lib/demos/maison-ambre/store.ts). A sold-out dish disappears
 * from the menu; a new price shows everywhere. "Reset the demo" restores menu.ts.
 */
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, CATEGORY_SLUGS, DISHES, type Dish } from "@/lib/demos/maison-ambre/menu";
import { isValidPrice, resetOverrides, saveOverrides, useMenu } from "@/lib/demos/maison-ambre/store";
import { BASE, DishPhoto, Footer, Header, useDocTitle, useT } from "./Shared";

type Edit = { price?: string; available?: boolean };

export function Manager() {
  const { lang, t } = useT();
  const m = t.mgr;
  useDocTitle(t.meta.manager);
  const { overrides, priceOf, isAvailable } = useMenu();
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const priceText = (d: Dish) => edits[d.slug]?.price ?? String(priceOf(d));
  const available = (d: Dish) => edits[d.slug]?.available ?? isAvailable(d);
  const dirty = Object.keys(edits).length > 0;

  const edit = (d: Dish, e: Edit) => {
    setEdits((all) => ({ ...all, [d.slug]: { ...all[d.slug], ...e } }));
    setStatus(null);
  };

  const save = () => {
    const prices = { ...overrides.prices };
    for (const d of DISHES) {
      const text = edits[d.slug]?.price;
      if (text === undefined) continue;
      const n = /^\s*\d+\s*$/.test(text) ? Number(text) : NaN;
      if (!isValidPrice(n)) {
        setStatus({ kind: "error", text: m.invalid(d.name[lang]) });
        document.getElementById(`price-${d.slug}`)?.focus();
        return;
      }
      prices[d.slug] = n;
    }
    saveOverrides({ prices, soldOut: DISHES.filter((d) => !available(d)).map((d) => d.slug) });
    setEdits({});
    setStatus({ kind: "ok", text: m.saved });
  };

  const reset = () => {
    if (!window.confirm(m.confirmReset)) return;
    resetOverrides();
    setEdits({});
    setStatus({ kind: "ok", text: m.resetDone });
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 pb-28 md:px-8">
        <h1 className="mt-6 font-ma-display text-4xl">{m.title}</h1>
        <p className="mt-2 text-[15px] text-ma-mute">{m.intro}</p>
        <Link href={`${BASE}/carte`} className="mt-1 inline-flex min-h-11 items-center text-sm text-ma-amber underline underline-offset-4">
          {m.openMenu}
        </Link>

        {CATEGORY_SLUGS.map((c) => (
          <section key={c} aria-labelledby={`mgr-${c}`} className="mt-7">
            <h2 id={`mgr-${c}`} className="text-xs font-semibold tracking-[0.18em] text-ma-amber uppercase">
              {CATEGORIES[c][lang]}
            </h2>
            <ul className="mt-3 grid gap-2.5">
              {DISHES.filter((d) => d.category === c).map((d) => {
                const on = available(d);
                const changed = edits[d.slug] !== undefined;
                return (
                  <li key={d.slug} className={`flex flex-wrap items-center gap-3 rounded-2xl border bg-ma-card p-3 ${changed ? "border-ma-amber/60" : "border-ma-line"}`}>
                    <DishPhoto photo={d.photo} lang={lang} sizes="56px" glow={false} className={`w-14 shrink-0 ${on ? "" : "opacity-40 grayscale"}`} />
                    <p className="min-w-0 flex-1 font-medium leading-snug">{d.name[lang]}</p>
                    <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                      <label htmlFor={`price-${d.slug}`} className="sr-only">
                        {m.priceLabel(d.name[lang])}
                      </label>
                      <div className="flex items-center rounded-xl border border-ma-line bg-ma-bg focus-within:border-ma-amber" dir="ltr">
                        <input
                          id={`price-${d.slug}`}
                          inputMode="numeric"
                          autoComplete="off"
                          value={priceText(d)}
                          onChange={(e) => edit(d, { price: e.target.value })}
                          className="h-11 w-20 bg-transparent px-3 text-end text-base text-ma-ivory outline-none"
                        />
                        <span className="pe-3 text-sm text-ma-mute">DH</span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={`${d.name[lang]} — ${m.available}`}
                        onClick={() => edit(d, { available: !on })}
                        className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-1 text-sm"
                      >
                        <span className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-ma-amber" : "bg-ma-line"}`}>
                          <span className={`absolute top-1 size-5 rounded-full bg-ma-ivory transition-all ${on ? "start-6" : "start-1"}`} />
                        </span>
                        <span aria-hidden="true" className={`w-[5.5rem] text-start ${on ? "text-ma-ivory" : "text-ma-amber"}`}>
                          {on ? m.available : m.soldOut}
                        </span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <button type="button" onClick={reset} className="mt-8 inline-flex min-h-11 items-center rounded-full border border-ma-line px-5 text-sm text-ma-mute hover:border-ma-amber/60 hover:text-ma-ivory">
          {m.reset}
        </button>
      </main>

      {/* Save bar, always in reach */}
      <div className="sticky bottom-0 z-20 border-t border-ma-line bg-ma-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 md:px-8">
          <p role="status" className={`min-w-0 flex-1 text-sm ${status?.kind === "error" ? "text-[#FF9C8A]" : status ? "text-ma-amber" : "text-ma-mute"}`}>
            {status?.text ?? (dirty ? m.unsaved : "")}
          </p>
          <button type="button" onClick={save} className="min-h-12 shrink-0 rounded-full bg-ma-amber px-7 font-semibold text-ma-bg hover:brightness-110">
            {m.save}
          </button>
        </div>
      </div>
      <Footer managerLink={false} />
    </>
  );
}
