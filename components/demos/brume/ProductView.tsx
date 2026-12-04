"use client";
/**
 * Product page (validated Produit mock-up): rail at the top, the garment hanging large in the centre,
 * dropping onto the rail on arrival. Vertical colour swatches on the right, colour name written
 * vertically; a new colour rises from the bottom through the garment (layer + clip-path, 600 ms).
 * "Front · drag to turn": a horizontal drag (or a click) shows the back. Sizes S/M/L/XL in a rounded
 * selector, measurements follow the size, sold-out sizes disabled. "Add to bag": "Adding…" with a
 * filling bar (900 ms), then "Added ✓", the bag badge grows. The next piece as a ghost on the right.
 * Shareable URL: /demos/brume/produit/<slug>?couleur=<c> (kept in sync with replaceState).
 *
 * `inline` (attract mode): same view inside the home page, no URL change, driven through the ref.
 */
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { COLORS, type ColorId, displayName, PRODUCTS, type Product, type Size } from "@/lib/demos/brume/catalog";
import { defaultSize, inStock, stockOf } from "@/lib/demos/brume/cart";
import { useColorTransition } from "@/lib/demos/brume/colorTransition";
import { formatDH, productHref } from "@/lib/demos/brume/url";
import { BagIcon, Rail } from "./Chrome";
import { GarmentVisual } from "./Garment";
import { useShop } from "./Shop";

export type ProductHandle = { setColor: (c: ColorId) => void; setSize: (s: Size) => void; add: () => void };
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = { product: Product; initialColor: ColorId; inline?: boolean };

export const ProductView = forwardRef<ProductHandle, Props>(function ProductView({ product: p, initialColor, inline = false }, ref) {
  const { t, lang, add, lines, attract } = useShop();
  // Base layer + (only while it rises) the new colour on top: see lib/demos/brume/colorTransition.ts
  const { layers, color, pick, end } = useColorTransition(initialColor);
  const [size, setSizeState] = useState<Size | null>(defaultSize(p));
  const [view, setView] = useState<"front" | "back">("front");
  const [turning, setTurning] = useState(false);
  const [phase, setPhase] = useState<"idle" | "adding" | "added">("idle");
  const drag = useRef<number | null>(null);
  const dragged = useRef(false); // a drag already turned the garment: ignore the click that follows

  const money = (v: number) => formatDH(v, t.locale);
  const name = displayName(p, color, lang);
  const index = PRODUCTS.indexOf(p);
  const next = PRODUCTS[(index + 1) % PRODUCTS.length];
  const nextColor = next.colors[0];
  const nextName = displayName(next, nextColor, lang);

  const pickColor = (c: ColorId) => {
    if (c === color) return;
    pick(c);
    if (!inline && !attract) {
      const url = new URL(window.location.href);
      url.searchParams.set("couleur", c);
      window.history.replaceState(window.history.state, "", url);
    }
  };

  const turn = () => {
    if (turning) return;
    if (reduced()) return setView((v) => (v === "front" ? "back" : "front"));
    setTurning(true);
    window.setTimeout(() => setView((v) => (v === "front" ? "back" : "front")), 225);
    window.setTimeout(() => setTurning(false), 450);
  };

  const inBag = size ? lines.filter((l) => l.slug === p.slug && l.size === size).reduce((s, l) => s + l.qty, 0) : 0;
  const canAdd = !!size && inStock(p, size) && inBag < stockOf(p, size);

  const addToBag = () => {
    if (phase !== "idle" || !size || !canAdd) return;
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

  useImperativeHandle(ref, () => ({ setColor: pickColor, setSize: (s) => setSizeState(s), add: addToBag }));

  const m = size ? p.measures[size] : undefined;
  const soldOut = !p.sizes.some((s) => inStock(p, s));

  return (
    <main className="mx-auto max-w-[1360px] px-5 pb-12 md:px-10">
      <Rail className="mt-1.5 md:-mx-2.5" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)_260px]">
        {/* Left: name, price, view, size, add */}
        <div className="order-2 flex flex-col gap-5 md:order-1 md:pt-[140px]">
          <div>
            <p className="m-0 mb-1.5 text-xs text-br-mute">{t.product.index(index + 1, PRODUCTS.length)}</p>
            <h1 className="m-0 font-br-serif text-5xl leading-none font-normal md:text-[60px]">{name}</h1>
            <p className="m-0 mt-2.5 text-base">{money(p.price)}</p>
          </div>
          <button type="button" onClick={turn} className="flex min-h-11 items-center gap-2 self-start text-xs text-br-mute">
            <span aria-hidden="true" className={`h-0.5 w-[18px] ${view === "front" ? "bg-br-ink" : "bg-[#CFCFCB]"}`} />
            <span aria-hidden="true" className={`h-0.5 w-1.5 ${view === "back" ? "bg-br-ink" : "bg-[#CFCFCB]"}`} />
            <span>
              {t.product.view[view]} · {t.product.turn}
            </span>
            <span className="sr-only"> — {t.product.turnButton(view)}</span>
          </button>
          <div>
            <div className="mb-2 flex justify-between text-xs text-br-mute">
              <span className="tracking-[0.1em] uppercase">{t.product.size}</span>
              <span aria-live="polite">{p.sizes[0] === "TU" ? t.product.oneSize : m ? t.product.measure(p.kind, m.a, m.b) : ""}</span>
            </div>
            <div role="radiogroup" aria-label={t.product.size} className="grid rounded-full bg-[#EFEFEC] p-1" style={{ gridTemplateColumns: `repeat(${p.sizes.length}, minmax(0, 1fr))` }}>
              {p.sizes.map((s) => {
                const on = s === size;
                const out = !inStock(p, s);
                return (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={out || attract}
                    onClick={() => setSizeState(s)}
                    aria-label={out ? `${t.size[s]}, ${t.product.soldOut}` : t.size[s]}
                    className={`relative min-h-11 rounded-full text-[13px] font-medium transition-colors ${on ? "bg-br-ink text-br-bg" : out ? "text-[#9A9A9A] line-through" : "text-[#555] hover:text-br-ink"}`}
                  >
                    {t.size[s]}
                  </button>
                );
              })}
            </div>
            {size && <p className="m-0 mt-2 min-h-[1.5em] text-xs text-br-mute">{t.product.left(stockOf(p, size))}</p>}
          </div>
          <button
            type="button"
            onClick={addToBag}
            disabled={soldOut || !canAdd}
            aria-live="polite"
            className="relative flex min-h-[52px] items-center justify-center gap-2 overflow-hidden rounded-full bg-br-ink text-sm font-medium text-br-bg disabled:opacity-40"
          >
            {phase === "adding" && <span className="br-fill absolute inset-y-0 left-0 bg-[#3A3A3A]" />}
            <span className="relative">
              <BagIcon size={16} />
            </span>
            <span className="relative">{soldOut ? t.product.allSoldOut : phase === "adding" ? t.product.adding : phase === "added" ? t.product.added : t.product.add}</span>
          </button>
          <p className="m-0 text-xs leading-relaxed text-br-mute">
            {p.material[lang]} {t.product.delivery}
          </p>
        </div>

        {/* Centre: the garment (drop on arrival, rising colour, turn) */}
        <div className="order-1 -mt-4 flex justify-center drop-shadow-[0_28px_28px_rgba(0,0,0,.16)] md:order-2">
          <button
            type="button"
            aria-label={`${name} — ${t.product.turnButton(view)}`}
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
              else turn(); // click, tap, Enter or Space
            }}
            className="br-drop relative w-[min(78vw,470px)] cursor-grab touch-pan-y active:cursor-grabbing"
            style={{ viewTransitionName: inline ? undefined : "br-garment" }}
          >
            {/* One container moves (drop, turn) for both layers; the layers themselves never move */}
            <div className={`relative ${turning ? "br-turning" : ""}`}>
              <GarmentVisual slug={p.slug} colorId={layers.base} kind={p.kind} zip={p.zip} color={COLORS[layers.base].hex} label={name} view={view} sizes="(min-width: 768px) 470px, 78vw" priority />
              {layers.top && (
                <div
                  key={layers.key} // new key = the reveal restarts from the bottom
                  aria-hidden="true"
                  className="br-reveal absolute inset-0"
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) end(layers.key);
                  }}
                >
                  <GarmentVisual slug={p.slug} colorId={layers.top} kind={p.kind} zip={p.zip} color={COLORS[layers.top].hex} label={name} view={view} sizes="(min-width: 768px) 470px, 78vw" />
                </div>
              )}
            </div>
          </button>
        </div>

        {/* Right: vertical swatches + colour name, ghost of the next piece */}
        <div className="order-1 flex justify-center gap-5 md:order-3 md:col-span-2 md:justify-center lg:col-span-1 lg:justify-start lg:pt-[120px]">
          <div role="radiogroup" aria-label={t.product.color} className="flex flex-wrap items-center justify-center gap-x-1 lg:flex-col lg:flex-nowrap lg:justify-start">
            {p.colors.map((c) => {
              const on = c === color;
              return (
                <button key={c} type="button" role="radio" aria-checked={on} aria-label={COLORS[c][lang]} onClick={() => pickColor(c)} disabled={attract} className="grid size-11 place-items-center disabled:cursor-default">
                  <span
                    className="block size-4 rounded-full transition-[box-shadow,transform] duration-200"
                    style={{
                      background: COLORS[c].hex,
                      boxShadow: on ? "0 0 0 2px #FAFAF8, 0 0 0 3.5px #111" : "inset 0 0 0 1px rgba(0,0,0,.12)",
                      transform: on ? "scale(1.15)" : "none",
                    }}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-xs tracking-[0.12em] text-br-mute uppercase lg:mt-1.5 lg:ml-0 lg:[writing-mode:vertical-rl]" aria-live="polite">
              {COLORS[color][lang]}
            </span>
          </div>
          {!inline && (
            <a href={productHref(next.slug, nextColor)} aria-label={t.product.nextLabel(nextName)} className="mt-2.5 hidden w-[190px] no-underline opacity-[0.22] transition-opacity hover:opacity-60 lg:block">
              <GarmentVisual slug={next.slug} colorId={nextColor} kind={next.kind} zip={next.zip} color={COLORS[nextColor].hex} label={nextName} sizes="190px" />
              <p className="m-0 mt-2 text-center text-xs">{t.product.next(nextName)}</p>
            </a>
          )}
        </div>
      </div>
      {!inline && (
        <a href={productHref(next.slug, nextColor)} className="mt-6 flex min-h-11 items-center justify-end text-[13px] lg:hidden">
          {t.product.next(nextName)} →
        </a>
      )}
    </main>
  );
});
