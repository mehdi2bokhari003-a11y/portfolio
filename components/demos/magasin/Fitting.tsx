"use client";
/**
 * Fitting room (BRUME's "looks" row, with the shop's real photos): a row of silhouettes, each wearing
 * one of the tops; the selected one grows (×1.28), the others fade with their distance (click or ←/→).
 * Below, the pair of sneakers worn by every silhouette. Side panel: the outfit, "Add the outfit".
 */
import { useEffect, useRef, useState } from "react";
import { displayName, FITTING_SHOES, FITTING_TOPS, priceOf, productBySlug } from "@/lib/demos/magasin/catalog";
import { defaultSize } from "@/lib/demos/magasin/cart";
import { BASE, formatPrice, productHref } from "@/lib/demos/magasin/url";
import { SubHeader } from "./Chrome";
import { ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

const SKINS = ["#B98A68", "#8A5E44", "#D2A584", "#A87556", "#C39272", "#7A5038"];

/** Plain trousers under the top (not sold: only to dress the silhouette). */
function Trousers() {
  return (
    <svg viewBox="0 0 200 240" className="block h-auto w-full" aria-hidden="true">
      <path d="M58 20 H142 L150 214 Q151 222 143 224 L112 226 Q106 226 105 220 L100 90 L95 220 Q94 226 88 226 L57 224 Q49 222 50 214 Z" fill="#C9C7C1" />
      <path d="M100 30 L100 90" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
    </svg>
  );
}

export function Fitting() {
  const { t, add } = useShop();
  const [sel, setSel] = useState(Math.min(2, FITTING_TOPS.length - 1));
  const [shoe, setShoe] = useState(0);
  const [added, setAdded] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const box = scroller.current;
    const el = refs.current[sel];
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    const smooth = !first.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? "smooth" : "instant" });
  }, [sel]);

  const top = FITTING_TOPS[sel];
  const pair = FITTING_SHOES[shoe];
  const items = [top, pair].map((it) => ({ ...it, p: productBySlug(it.slug)! }));
  const prices = items.map((i) => priceOf(i.p));
  const totalPrice = prices.includes(null) ? null : prices.reduce<number>((s, v) => s + (v ?? 0), 0);

  const select = (i: number, focus = false) => {
    const j = (i + FITTING_TOPS.length) % FITTING_TOPS.length;
    setSel(j);
    setAdded(false);
    if (focus) refs.current[j]?.focus();
  };

  const addOutfit = () => {
    let any = false;
    for (const i of items) if (add({ slug: i.slug, color: i.color, size: defaultSize(i.p) })) any = true;
    if (any) setAdded(true);
  };

  const pairName = displayName(items[1].p, pair.color);

  return (
    <div className="min-h-svh bg-br-bg-looks">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      <div className="mt-2 px-5 text-center">
        <h1 className="m-0 font-br-serif text-[44px] leading-none font-normal italic md:text-[54px]">{t.fitting.title}</h1>
        <p className="m-0 mx-auto mt-2 mb-3 max-w-[420px] text-xs text-br-mute">{t.fitting.sub}</p>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 pt-4 pb-16 md:px-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end">
        <div className="min-w-0">
          {/* Silhouettes: one per top, all wearing the chosen pair */}
          <div ref={scroller} className="br-scroll relative -mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
            <div className="flex min-w-max items-end justify-center gap-1.5 pt-24 pb-2" role="radiogroup" aria-label={t.fitting.tops}>
              {FITTING_TOPS.map((l, i) => {
                const d = Math.abs(i - sel);
                const on = d === 0;
                const p = productBySlug(l.slug)!;
                const name = displayName(p, l.color);
                return (
                  <button
                    key={`${l.slug}-${l.color}`}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    aria-label={t.fitting.topLabel(name)}
                    onClick={() => select(i)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                        e.preventDefault();
                        select(i + 1, true);
                      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                        e.preventDefault();
                        select(i - 1, true);
                      }
                    }}
                    className="br-look flex w-[150px] origin-bottom flex-col items-center"
                    style={{
                      transform: `scale(${on ? 1.28 : Math.max(0.62, 0.82 - 0.06 * d)})`,
                      opacity: on ? 1 : Math.max(0.18, 0.5 - 0.1 * d),
                      filter: on ? "drop-shadow(0 20px 20px rgba(0,0,0,.14))" : "grayscale(.4)",
                      margin: `0 ${on ? 40 : 0}px`,
                      zIndex: on ? 3 : 1,
                    }}
                  >
                    <div className="relative z-[2] -mb-3 h-[44px] w-[36px] rounded-[50%_50%_46%_46%]" style={{ background: SKINS[i % SKINS.length] }} />
                    <div className="relative z-[1] w-[150px]">
                      <ProductImage slug={l.slug} color={l.color} label={name} aspect="aspect-[200/215]" sizes="190px" />
                    </div>
                    <div className="-mt-[34px] w-[104px]">
                      <Trousers />
                    </div>
                    <div className="-mt-[18px] w-[92px]">
                      <ProductImage slug={pair.slug} color={pair.color} label={pairName} aspect="aspect-[3/2]" sizes="140px" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="m-0 mt-4 text-xs text-br-mute">{t.fitting.hint}</p>

          {/* The pair worn by the silhouettes */}
          <div className="mt-6">
            <p className="m-0 mb-2 text-[11px] tracking-[0.12em] text-br-mute uppercase">{t.fitting.shoes}</p>
            <div role="radiogroup" aria-label={t.fitting.shoes} className="flex flex-wrap gap-2">
              {FITTING_SHOES.map((s, i) => {
                const p = productBySlug(s.slug)!;
                const on = i === shoe;
                const name = displayName(p, s.color);
                return (
                  <button
                    key={`${s.slug}-${s.color}`}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={t.fitting.shoeLabel(name)}
                    onClick={() => {
                      setShoe(i);
                      setAdded(false);
                    }}
                    className={`w-[96px] rounded-md bg-white p-2 transition-shadow ${on ? "shadow-[0_0_0_2px_#111]" : "shadow-[0_0_0_1px_#DADAD6] hover:shadow-[0_0_0_1px_#111]"}`}
                  >
                    <ProductImage slug={s.slug} color={s.color} label="" aspect="aspect-[3/2]" sizes="96px" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* The outfit */}
        <aside className="flex flex-col gap-3" aria-live="polite">
          <p className="m-0 text-xs text-br-mute">{t.fitting.look}</p>
          {items.map((i) => {
            const name = displayName(i.p, i.color);
            return (
              <a key={i.slug} href={productHref(i.slug, i.color)} className="flex items-center gap-3 rounded-md bg-white p-3 no-underline shadow-[0_10px_24px_rgba(0,0,0,.06)]">
                <div className="w-[72px] shrink-0 rounded bg-br-card p-1.5">
                  <ProductImage slug={i.slug} color={i.color} label={name} sizes="72px" />
                </div>
                <div>
                  {i.p.brand && <div className="text-[11px] tracking-[0.1em] text-br-mute uppercase">{i.p.brand}</div>}
                  <div className="text-[13px]">{name}</div>
                  <div className="mt-1 text-xs text-br-mute">{formatPrice(priceOf(i.p))}</div>
                </div>
              </a>
            );
          })}
          <button type="button" onClick={addOutfit} className="min-h-12 rounded-full bg-br-ink text-[13px] font-medium text-br-bg">
            {added ? t.fitting.added : totalPrice === null ? t.fitting.add : `${t.fitting.add} · ${formatPrice(totalPrice)}`}
          </button>
        </aside>
      </div>
    </div>
  );
}
