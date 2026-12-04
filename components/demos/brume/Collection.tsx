"use client";
/**
 * New collection (validated Looks mock-up): italic serif title, a row of 7 silhouettes. The selected one
 * grows (×1.28), the others fade and shrink with their distance; click or ←/→ to change.
 * Side panel: the look's pieces (thumbnail, name, price), total, "Add the look" (default sizes).
 */
import { useEffect, useRef, useState } from "react";
import { COLORS, displayName, LOOKS, productBySlug } from "@/lib/demos/brume/catalog";
import { defaultSize } from "@/lib/demos/brume/cart";
import { BASE, formatDH, productHref } from "@/lib/demos/brume/url";
import { SubHeader } from "./Chrome";
import { GarmentVisual } from "./Garment";
import { useShop } from "./Shop";

export function Collection() {
  const { t, lang, add, attract } = useShop();
  const [sel, setSel] = useState(3);
  const [added, setAdded] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // Phones / tablets: the row scrolls sideways, keep the selected silhouette in the middle
  useEffect(() => {
    const box = scroller.current;
    const el = refs.current[sel];
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    const smooth = !first.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    // First centring is instant (no animation on arrival), later ones glide
    box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? "smooth" : "instant" });
  }, [sel]);
  const money = (v: number) => formatDH(v, t.locale);
  const look = LOOKS[sel];
  const items = [look.top, look.bottom].map((it) => ({ ...it, p: productBySlug(it.slug)! }));
  const totalPrice = items.reduce((s, i) => s + i.p.price, 0);

  const select = (i: number, focus = false) => {
    const j = (i + LOOKS.length) % LOOKS.length;
    setSel(j);
    setAdded(false);
    if (focus) refs.current[j]?.focus();
  };

  const addLook = () => {
    let any = false;
    for (const i of items) {
      const size = defaultSize(i.p);
      if (size && add({ slug: i.slug, color: i.color, size })) any = true;
    }
    if (any) setAdded(true);
  };

  return (
    <div className="min-h-svh bg-br-bg-looks">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      <div className="mt-2 text-center">
        <h1 className="m-0 font-br-serif text-[44px] leading-none font-normal italic md:text-[54px]">{t.collection.title}</h1>
        <p className="m-0 mt-2 mb-3 text-xs text-br-mute">{t.collection.sub}</p>
        <a href={`${BASE}#nouveautes`} className="inline-flex min-h-11 items-center rounded-full bg-br-ink px-5 text-xs text-br-bg-looks no-underline hover:text-br-bg-looks">
          {t.collection.shopAll}
        </a>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 pt-6 pb-10 md:px-10 lg:grid-cols-[minmax(0,1fr)_250px] lg:items-end">
        {/* Silhouettes */}
        <div ref={scroller} className="br-scroll relative -mx-5 overflow-x-auto px-5 lg:mx-0 lg:overflow-visible lg:px-0">
          <div className="flex min-w-max items-end justify-center gap-1.5 pt-24 pb-2 lg:min-w-0" role="radiogroup" aria-label={t.collection.title}>
            {LOOKS.map((l, i) => {
              const d = Math.abs(i - sel);
              const on = d === 0;
              const top = productBySlug(l.top.slug)!;
              const bottom = productBySlug(l.bottom.slug)!;
              const topName = displayName(top, l.top.color, lang);
              return (
                <button
                  key={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  aria-label={t.collection.lookLabel(i + 1, topName)}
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
                  className="br-look flex origin-bottom flex-col items-center"
                  style={{
                    transform: `scale(${on ? 1.28 : Math.max(0.62, 0.82 - 0.06 * d)})`,
                    opacity: on ? 1 : Math.max(0.18, 0.5 - 0.1 * d),
                    filter: on ? "drop-shadow(0 20px 20px rgba(0,0,0,.14))" : "grayscale(.4)",
                    margin: `0 ${on ? 40 : 0}px`,
                    zIndex: on ? 3 : 1,
                  }}
                >
                  <div className="relative z-[2] -mb-5 h-[46px] w-[38px] rounded-[50%_50%_46%_46%]" style={{ background: l.skin }} />
                  <div className="relative z-[1] w-[140px]">
                    <GarmentVisual slug={top.slug} colorId={l.top.color} kind={top.kind} zip={top.zip} color={COLORS[l.top.color].hex} hanger={false} label={topName} sizes="140px" />
                  </div>
                  <div className="-mt-[53px] w-[124px]">
                    <GarmentVisual slug={bottom.slug} colorId={l.bottom.color} kind={bottom.kind} color={COLORS[l.bottom.color].hex} hanger={false} label={displayName(bottom, l.bottom.color, lang)} sizes="124px" />
                  </div>
                  <div className="-mt-2 flex gap-5" aria-hidden="true">
                    <span className="h-[11px] w-8 rounded-[10px_10px_4px_4px] bg-[#F7F7F5] shadow-[0_0_0_1px_#CFCFCB]" />
                    <span className="h-[11px] w-8 rounded-[10px_10px_4px_4px] bg-[#F7F7F5] shadow-[0_0_0_1px_#CFCFCB]" />
                  </div>
                </button>
              );
            })}
          </div>
          <p className="m-0 mt-4 text-xs text-br-mute">{t.collection.hint}</p>
        </div>

        {/* The look */}
        <aside className="flex flex-col gap-3" aria-live="polite">
          <p className="m-0 text-xs text-br-mute">{t.collection.look(sel + 1)}</p>
          {items.map((i) => {
            const name = displayName(i.p, i.color, lang);
            return (
              <a key={i.slug} href={productHref(i.slug, i.color)} className="flex items-center gap-3 rounded-md bg-white p-3 no-underline shadow-[0_10px_24px_rgba(0,0,0,.06)]">
                <div className="w-[72px] shrink-0 rounded bg-br-card p-1.5">
                  <GarmentVisual slug={i.slug} colorId={i.color} kind={i.p.kind} zip={i.p.zip} color={COLORS[i.color].hex} hanger={false} label={name} sizes="72px" />
                </div>
                <div>
                  <div className="text-[13px]">{name}</div>
                  <div className="mt-1 text-xs text-br-mute">{money(i.p.price)}</div>
                </div>
              </a>
            );
          })}
          <button type="button" onClick={addLook} disabled={attract} className="min-h-12 rounded-full bg-br-ink text-[13px] font-medium text-br-bg-looks disabled:opacity-40">
            {added ? t.collection.lookAdded : t.collection.addLook(money(totalPrice))}
          </button>
        </aside>
      </div>
    </div>
  );
}
