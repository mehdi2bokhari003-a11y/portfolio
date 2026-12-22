"use client";
/**
 * Manager view (not linked from the guest navigation, only from the footer):
 * - "Ingredients and options": oat milk, lactose-free milk (reminded on milk drinks), morning set
 *   (box on the welcome page);
 * - "Menu and prices": a price to change and an Available / Sold out switch for each item.
 * DEMO MODE: saved in this browser (lib/demos/cafe-noisette/store.ts). "Reset the demo" restores menu.ts.
 */
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, CATEGORY_SLUGS, ITEMS, type Item } from "@/lib/demos/cafe-noisette/menu";
import { OPTION_KEYS, isValidPrice, resetOverrides, saveOverrides, useMenu, type OptionKey, type Options } from "@/lib/demos/cafe-noisette/store";
import { BASE, Footer, Header, Switch, useDocTitle, useT } from "./Shared";

type Edit = { price?: string; available?: boolean };

export function Manager() {
  const { lang, t } = useT();
  const m = t.mgr;
  useDocTitle(t.meta.manager);
  const { overrides, priceOf, isAvailable } = useMenu();
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [optEdits, setOptEdits] = useState<Partial<Options>>({});
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const priceText = (d: Item) => edits[d.slug]?.price ?? String(priceOf(d));
  const available = (d: Item) => edits[d.slug]?.available ?? isAvailable(d);
  const option = (k: OptionKey) => optEdits[k] ?? overrides.options[k];
  const dirty = Object.keys(edits).length > 0 || Object.keys(optEdits).length > 0;

  const edit = (d: Item, e: Edit) => {
    setEdits((all) => ({ ...all, [d.slug]: { ...all[d.slug], ...e } }));
    setStatus(null);
  };
  const editOption = (k: OptionKey, v: boolean) => {
    setOptEdits((all) => ({ ...all, [k]: v }));
    setStatus(null);
  };

  const save = () => {
    const prices = { ...overrides.prices };
    for (const d of ITEMS) {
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
    saveOverrides({
      prices,
      soldOut: ITEMS.filter((d) => !available(d)).map((d) => d.slug),
      options: { ...overrides.options, ...optEdits },
    });
    setEdits({});
    setOptEdits({});
    setStatus({ kind: "ok", text: m.saved });
  };

  const reset = () => {
    if (!window.confirm(m.confirmReset)) return;
    resetOverrides();
    setEdits({});
    setOptEdits({});
    setStatus({ kind: "ok", text: m.resetDone });
  };

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 md:px-8">
        <h1 className="mt-6 font-cn-display text-4xl font-semibold">{m.title}</h1>
        <p className="mt-2 text-[15px] text-cn-mute">{m.intro}</p>
        <Link href={`${BASE}/carte`} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-cn-caramel underline underline-offset-4">
          {m.openMenu}
        </Link>

        {/* Ingredients and options */}
        <section aria-labelledby="mgr-options" className="mt-6">
          <h2 id="mgr-options" className="font-cn-display text-2xl font-semibold">
            {m.optionsTitle}
          </h2>
          <ul className="mt-3 divide-y divide-cn-line overflow-hidden rounded-[22px] bg-cn-card ring-1 ring-cn-line">
            {OPTION_KEYS.map((k) => (
              <li key={k} className={`flex items-center gap-3 px-4 py-2.5 ${optEdits[k] !== undefined ? "bg-cn-rose/40" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold leading-snug">{m.options[k]}</p>
                  <p className="text-[13px] text-cn-mute">{m.optionHints[k]}</p>
                </div>
                <Switch checked={option(k)} onChange={(v) => editOption(k, v)} label={m.options[k]} onText={m.on} offText={m.off} />
              </li>
            ))}
          </ul>
        </section>

        {/* Menu and prices */}
        <section aria-labelledby="mgr-menu" className="mt-9">
          <h2 id="mgr-menu" className="font-cn-display text-2xl font-semibold">
            {m.menuTitle}
          </h2>
          {CATEGORY_SLUGS.map((c) => (
            <div key={c} className="mt-5">
              <h3 className="text-[13px] font-semibold tracking-[0.14em] text-cn-caramel uppercase">{CATEGORIES[c].name[lang]}</h3>
              <ul className="mt-2.5 grid gap-2.5">
                {ITEMS.filter((d) => d.category === c).map((d) => {
                  const on = available(d);
                  const changed = edits[d.slug] !== undefined;
                  return (
                    <li key={d.slug} className={`flex flex-wrap items-center gap-3 rounded-[20px] bg-cn-card p-3 ring-1 ${changed ? "ring-cn-caramel" : "ring-cn-line"}`}>
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-cn-bg">
                        <Image
                          src={d.photo.src}
                          alt={d.photo.alt[lang]}
                          fill
                          sizes="56px"
                          className={`object-cover ${on ? "" : "opacity-50 grayscale"}`}
                          style={d.photo.focus ? { objectPosition: d.photo.focus } : undefined}
                        />
                      </span>
                      <p className="min-w-0 flex-1 font-semibold leading-snug">{d.name[lang]}</p>
                      <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                        <label htmlFor={`price-${d.slug}`} className="sr-only">
                          {m.priceLabel(d.name[lang])}
                        </label>
                        <div className="flex items-center rounded-xl bg-cn-bg ring-1 ring-cn-line focus-within:ring-2 focus-within:ring-cn-caramel" dir="ltr">
                          <input
                            id={`price-${d.slug}`}
                            inputMode="numeric"
                            autoComplete="off"
                            value={priceText(d)}
                            onChange={(e) => edit(d, { price: e.target.value })}
                            className="h-11 w-20 bg-transparent px-3 text-end text-base font-semibold text-cn-ink outline-none"
                          />
                          <span className="pe-3 text-sm text-cn-mute">DH</span>
                        </div>
                        <Switch
                          checked={on}
                          onChange={(v) => edit(d, { available: v })}
                          label={`${d.name[lang]} — ${m.available}`}
                          onText={m.available}
                          offText={m.soldOut}
                          offTone="caramel"
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        <button type="button" onClick={reset} className="mt-8 inline-flex min-h-11 items-center rounded-full bg-cn-card px-5 text-sm font-medium text-cn-mute ring-1 ring-cn-line hover:text-cn-ink hover:ring-cn-caramel">
          {m.reset}
        </button>
      </main>

      {/* Save bar, always in reach */}
      <div className="sticky bottom-0 z-20 border-t border-cn-line bg-cn-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 md:px-8">
          <p role="status" className={`min-w-0 flex-1 text-sm font-medium ${status?.kind === "error" ? "text-[#B42318]" : status ? "text-cn-caramel" : "text-cn-mute"}`}>
            {status?.text ?? (dirty ? m.unsaved : "")}
          </p>
          <button type="button" onClick={save} className="min-h-12 shrink-0 rounded-full bg-cn-caramel px-7 font-semibold text-white hover:brightness-110">
            {m.save}
          </button>
        </div>
      </div>
      <Footer managerLink={false} />
    </>
  );
}
