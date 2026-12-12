"use client";
/**
 * Product page (same layout as BRUME): rail at the top, the real cut-out photo hanging large in the centre.
 * Colour swatches only when the product exists in several colours (the new colour rises through the photo).
 * Front/back turn only when a back photo exists. Sizes S–XL (clothes) or 40–45 (shoes), "Add to bag".
 * Shareable URL: /demos/magasin/produit/<slug>?couleur=<c> (kept in sync with replaceState).
 */
import { useEffect, useRef, useState } from "react";
import { basePriceOf, COLORS, type ColorId, displayName, priceOf, PRODUCTS, type Product, SALES, type Size, stockOf } from "@/lib/demos/magasin/catalog";
import { defaultSize } from "@/lib/demos/magasin/cart";
import { useColorTransition } from "@/lib/demos/magasin/colorTransition";
import { update } from "@/lib/demos/magasin/store";
import { formatPrice, productHref } from "@/lib/demos/magasin/url";
import { BagIcon, Rail } from "./Chrome";
import { ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function ProductView({ product: p, initialColor }: { product: Product; initialColor: ColorId }) {
  const { t, add } = useShop();
  const { layers, color, pick, end } = useColorTransition(initialColor);
  const [size, setSize] = useState<Size>(defaultSize(p));
  const [view, setView] = useState<"front" | "back">("front");
  const [turning, setTurning] = useState(false);
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");
  const drag = useRef<number | null>(null);
  const dragged = useRef(false);

  // One view per visit (admin dashboard "les plus vues")
  useEffect(() => {
    try {
      update((d) => {
        d.views[p.slug] = (d.views[p.slug] ?? 0) + 1;
      });
    } catch {}
  }, [p.slug]);

  const name = displayName(p, color);
  const left = stockOf(p.slug, color, size);
  const out = left === 0;
  const sale = SALES[p.slug] ?? 0;
  const index = Math.max(0, PRODUCTS.findIndex((x) => x.slug === p.slug));
  const next = PRODUCTS[(index + 1) % PRODUCTS.length];
  const nextColor = next.colors[0];
  const nextName = displayName(next, nextColor);
  const hasBack = !!p.photos[color]?.back;
  const shoes = p.category === "sneakers";

  const pickColor = (c: ColorId) => {
    if (c === color) return;
    pick(c);
    const url = new URL(window.location.href);
    url.searchParams.set("couleur", c);
    window.history.replaceState(window.history.state, "", url);
  };

  const turn = () => {
    if (turning || !hasBack) return;
    if (reduced()) return setView((v) => (v === "front" ? "back" : "front"));
    setTurning(true);
    window.setTimeout(() => setView((v) => (v === "front" ? "back" : "front")), 225);
    window.setTimeout(() => setTurning(false), 450);
  };

  const addToBag = () => {
    if (phase !== "idle" || out) return;
    setPhase("adding");
    window.setTimeout(
      () => {
        add({ slug: p.slug, color, size });
        setPhase("added");
        window.setTimeout(() => setPhase("idle"), 1700);
      },
      reduced() ? 0 : 900,
    );
  };

  const photo = (c: ColorId, priority = false) => (
    <ProductImage slug={p.slug} color={c} view={hasBack ? view : "front"} label={name} sizes="(min-width: 768px) 470px, 78vw" priority={priority} />
  );

  return (
    <main className="mx-auto max-w-[1360px] px-5 pb-16 md:px-10">
      <Rail className="mt-1.5 md:-mx-2.5" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)_260px]">
        {/* Left: brand, name, price, view, size, add */}
        <div className="order-2 flex flex-col gap-5 md:order-1 md:pt-[110px]">
          <div>
            <p className="m-0 mb-1.5 text-xs text-br-mute">
              {t.product.index(index + 1, PRODUCTS.length)}
              {p.brand && <span className="ml-2 tracking-[0.12em] text-br-ink uppercase">· {p.brand}</span>}
            </p>
            <h1 className="m-0 font-br-logo text-[34px] leading-[0.95] font-normal tracking-[-0.025em] uppercase md:text-[48px]">{name}</h1>
            <p className="m-0 mt-2.5 text-base">
              {sale > 0 && basePriceOf(p) !== null && <s className="mr-2 text-br-mute">{formatPrice(basePriceOf(p))}</s>}
              <span className={sale > 0 ? "text-[#B3261E]" : undefined}>{formatPrice(priceOf(p))}</span>
              {sale > 0 && <span className="ml-2 rounded-full bg-[#B3261E] px-2 py-0.5 align-middle text-[11px] text-white">−{sale} %</span>}
            </p>
          </div>
          {hasBack && (
            <button type="button" onClick={turn} className="flex min-h-11 items-center gap-2 self-start text-xs text-br-mute">
              <span aria-hidden="true" className={`h-0.5 w-[18px] ${view === "front" ? "bg-br-ink" : "bg-[#CFCFCB]"}`} />
              <span aria-hidden="true" className={`h-0.5 w-1.5 ${view === "back" ? "bg-br-ink" : "bg-[#CFCFCB]"}`} />
              <span>
                {t.product.view[view]} · {t.product.turn}
              </span>
              <span className="sr-only"> — {t.product.turnButton(view)}</span>
            </button>
          )}
          <div>
            <div className="mb-2 text-xs tracking-[0.1em] text-br-mute uppercase">{shoes ? t.product.shoeSize : t.product.size}</div>
            <div role="radiogroup" aria-label={shoes ? t.product.shoeSize : t.product.size} className="grid rounded-full bg-[#EFEFEC] p-1" style={{ gridTemplateColumns: `repeat(${p.sizes.length}, minmax(0, 1fr))` }}>
              {p.sizes.map((s) => {
                const on = s === size;
                const none = stockOf(p.slug, color, s) === 0;
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={none ? `${s}, ${t.product.sizeOut}` : undefined}
                    onClick={() => setSize(s)}
                    className={`relative min-h-11 rounded-full text-[13px] font-medium transition-colors ${on ? "bg-br-ink text-br-bg" : none ? "text-[#B5B5B0] line-through" : "text-[#555] hover:text-br-ink"}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
          {left !== null && left > 0 && left <= 2 && <p className="m-0 -mt-2 text-xs text-[#B3261E]">{t.product.lastOnes(left)}</p>}
          <button
            type="button"
            onClick={addToBag}
            disabled={out}
            aria-live="polite"
            className="relative flex min-h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full bg-br-ink text-sm font-medium text-br-bg shadow-[0_10px_24px_rgba(0,0,0,.18)] max-md:sticky max-md:bottom-12 max-md:z-10 disabled:bg-[#9A9A96] md:shadow-none"
          >
            {phase === "adding" && <span className="br-fill absolute inset-y-0 left-0 bg-[#3A3A3A]" />}
            <span className="relative">
              <BagIcon size={16} />
            </span>
            <span className="relative">{out ? t.product.soldOut : phase === "adding" ? t.product.adding : phase === "added" ? t.product.added : t.product.add}</span>
          </button>
          <p className="m-0 text-xs leading-relaxed text-br-mute">
            {p.description} {t.product.delivery}
          </p>
        </div>

        {/* Centre: the photo (drop on arrival, rising colour, turn) */}
        <div className="order-1 -mt-2 flex justify-center drop-shadow-[0_28px_28px_rgba(0,0,0,.16)] md:order-2">
          <button
            type="button"
            aria-label={hasBack ? `${name} — ${t.product.turnButton(view)}` : name}
            onPointerDown={(e) => (drag.current = e.clientX)}
            onPointerUp={(e) => {
              const start = drag.current;
              drag.current = null;
              if (start !== null && Math.abs(e.clientX - start) > 40) {
                dragged.current = true;
                turn();
              }
            }}
            onClick={() => {
              if (dragged.current) dragged.current = false;
              else turn();
            }}
            className={`br-drop relative w-[min(78vw,470px)] touch-pan-y pt-6 ${hasBack ? "cursor-grab active:cursor-grabbing" : "cursor-default"}`}
            style={{ viewTransitionName: "br-garment" }}
          >
            <div className={`relative ${turning ? "br-turning" : ""}`}>
              {photo(layers.base, true)}
              {layers.top && (
                <div
                  key={layers.key}
                  aria-hidden="true"
                  className="br-reveal absolute inset-0"
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) end(layers.key);
                  }}
                >
                  {photo(layers.top)}
                </div>
              )}
            </div>
          </button>
        </div>

        {/* Right: swatches (several colours only) + ghost of the next piece */}
        <div className="order-1 flex justify-center gap-5 md:order-3 md:col-span-2 md:justify-center lg:col-span-1 lg:justify-start lg:pt-[120px]">
          {p.colors.length > 1 && (
            <div role="radiogroup" aria-label={t.product.color} className="flex flex-wrap items-center justify-center gap-x-1 lg:flex-col lg:flex-nowrap lg:justify-start">
              {p.colors.map((c) => {
                const on = c === color;
                return (
                  <button key={c} type="button" role="radio" aria-checked={on} aria-label={COLORS[c].fr} onClick={() => pickColor(c)} className="grid size-11 place-items-center">
                    <span
                      className="block size-4 rounded-full transition-[box-shadow,transform] duration-200"
                      style={{
                        background: COLORS[c].hex,
                        boxShadow: on ? "0 0 0 2px #FAFAF8, 0 0 0 3.5px #111" : "inset 0 0 0 1px rgba(0,0,0,.15)",
                        transform: on ? "scale(1.15)" : "none",
                      }}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs tracking-[0.12em] text-br-mute uppercase lg:mt-1.5 lg:ml-0 lg:[writing-mode:vertical-rl]" aria-live="polite">
                {COLORS[color].fr}
              </span>
            </div>
          )}
          <a href={productHref(next.slug, nextColor)} aria-label={t.product.nextLabel(nextName)} className="mt-2.5 hidden w-[190px] no-underline opacity-[0.25] transition-opacity hover:opacity-60 lg:block">
            <ProductImage slug={next.slug} color={nextColor} label={nextName} sizes="190px" />
            <p className="m-0 mt-2 text-center text-xs">{t.product.next(nextName)}</p>
          </a>
        </div>
      </div>
      <a href={productHref(next.slug, nextColor)} className="mt-6 flex min-h-11 items-center justify-end text-[13px] lg:hidden">
        {t.product.next(nextName)} →
      </a>
    </main>
  );
}
