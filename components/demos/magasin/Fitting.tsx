"use client";
/**
 * Fitting room. A cabin (rod, curtains that open on arrival, warm light, floor) with a row of
 * silhouettes, one per top (BRUME's "looks" row: the selected one grows ×1.28, the others fade with
 * their distance; click or ←/→). Every silhouette wears the chosen bottom (styling only, not sold)
 * and the chosen pair of sneakers (no head: the clothes only). "Turn" shows the whole outfit from the back.
 *
 * Side panel: the top (colour swatches when it exists in several colours, size), the bottom, the pair
 * (pointure), "Random outfit", "Add the outfit" with the chosen sizes, "Ask on WhatsApp" (pre-filled
 * message + link) and "Copy the link". The outfit is kept in the URL (?haut=&paire=&bas=&t=&p=).
 */
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { COLORS, type ColorId, displayName, FITTING_SHOES, FITTING_TOPS, priceOf, productBySlug, type Size } from "@/lib/demos/magasin/catalog";
import { whatsappUrl } from "@/lib/demos/magasin/shop";
import { BASE, formatPrice, productHref } from "@/lib/demos/magasin/url";
import { SubHeader } from "./Chrome";
import type { MannequinHandle } from "./Mannequin3D";
import { photoFor, ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

/** Bottoms to style the silhouette (not sold). */
const BOTTOMS = [
  { id: "denim", label: "Jean brut", hex: "#3B4A63" },
  { id: "beige", label: "Chino beige", hex: "#CBBDA3" },
  { id: "gris", label: "Jogging gris", hex: "#A7A8A6" },
  { id: "noir", label: "Pantalon noir", hex: "#27272B" },
] as const;
type BottomId = (typeof BOTTOMS)[number]["id"];

const TOP_SIZES: Size[] = ["S", "M", "L", "XL"];
const SHOE_SIZES: Size[] = ["40", "41", "42", "43", "44", "45"];
const key = (it: { slug: string; color: ColorId }) => `${it.slug}.${it.color}`;
// three.js is only loaded here, after the page (never on the other pages)
const Mannequin3D = dynamic(() => import("./Mannequin3D"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-xs text-br-mute">…</div>,
});
const photoUrl = (base: string | null) => (base ? `/demos/magasin/products/${base}-1200.webp` : null);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Trousers drawn under the top: colour + side shading + top light, crease, hem. */
function Trousers({ color, back }: { color: string; back: boolean }) {
  const d = "M58 14 H142 L150 216 Q151 224 143 226 L112 228 Q106 228 105 222 L100 84 L95 222 Q94 228 88 228 L57 226 Q49 224 50 216 Z";
  return (
    <svg viewBox="0 0 200 240" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="mgPantSide" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".22" />
          <stop offset=".25" stopColor="#000" stopOpacity="0" />
          <stop offset=".75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".26" />
        </linearGradient>
        <linearGradient id="mgPantLight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".18" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".06" />
          <stop offset="1" stopColor="#000" stopOpacity=".12" />
        </linearGradient>
      </defs>
      <path d={d} fill={color} />
      <path d={d} fill="url(#mgPantSide)" />
      <path d={d} fill="url(#mgPantLight)" />
      <path d="M78 40 Q74 130 76 222 M122 40 Q126 130 124 222" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="1.6" />
      {back ? (
        <path d="M66 40 H90 V62 Q78 66 66 62 Z M110 40 H134 V62 Q122 66 110 62 Z" fill="#000" fillOpacity=".07" stroke="#000" strokeOpacity=".16" strokeWidth="1.2" />
      ) : (
        <path d="M100 18 V84" stroke="#000" strokeOpacity=".16" strokeWidth="1.6" />
      )}
      <path d="M52 214 Q70 220 94 216 M106 216 Q130 220 148 214" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="5" strokeDasharray="1 2.5" />
    </svg>
  );
}

function Chips<T extends string>({ label, values, value, onChange }: { label: string; values: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid rounded-full bg-[#EAEAE6] p-1" style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}>
      {values.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={`min-h-10 rounded-full text-xs font-medium transition-colors ${v === value ? "bg-br-ink text-br-bg" : "text-[#555] hover:text-br-ink"}`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

export function Fitting() {
  const { t, add } = useShop();
  const [sel, setSel] = useState(Math.min(2, FITTING_TOPS.length - 1));
  const [shoe, setShoe] = useState(0);
  const [bottom, setBottom] = useState<BottomId>("denim");
  const [topSize, setTopSize] = useState<Size>("M");
  const [shoeSize, setShoeSize] = useState<Size>("42");
  const [view, setView] = useState<"front" | "back">("front");
  const [turning, setTurning] = useState(false);
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<"3d" | "silhouettes">("3d");
  const [view3d, setView3d] = useState<"front" | "back">("front");
  const mannequin = useRef<MannequinHandle>(null);
  const pickerRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const ready = useRef(false);

  // Outfit from the URL (shared link), read once after hydration
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ti = FITTING_TOPS.findIndex((it) => key(it) === q.get("haut"));
    const si = FITTING_SHOES.findIndex((it) => key(it) === q.get("paire"));
    const b = BOTTOMS.find((x) => x.id === q.get("bas"));
    const ts = TOP_SIZES.find((s) => s === q.get("t"));
    const ss = SHOE_SIZES.find((s) => s === q.get("p"));
    queueMicrotask(() => {
      if (ti >= 0) setSel(ti);
      if (si >= 0) setShoe(si);
      if (b) setBottom(b.id);
      if (ts) setTopSize(ts);
      if (ss) setShoeSize(ss);
      ready.current = true;
    });
  }, []);

  const top = FITTING_TOPS[sel];
  const pair = FITTING_SHOES[shoe];
  const topP = productBySlug(top.slug)!;
  const pairP = productBySlug(pair.slug)!;
  const bottomInfo = BOTTOMS.find((b) => b.id === bottom)!;
  const topName = displayName(topP, top.color);
  const pairName = displayName(pairP, pair.color);

  // Keep the outfit in the URL (shareable)
  useEffect(() => {
    if (!ready.current) return;
    const url = new URL(window.location.href);
    url.search = new URLSearchParams({ haut: key(top), paire: key(pair), bas: bottom, t: topSize, p: shoeSize }).toString();
    window.history.replaceState(window.history.state, "", url);
  }, [top, pair, bottom, topSize, shoeSize]);

  // Phones / tablets: keep the selected silhouette in the middle of the row
  useEffect(() => {
    const box = scroller.current;
    const el = refs.current[sel];
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    const smooth = !first.current && !reduced();
    first.current = false;
    box.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth ? "smooth" : "instant" });
  }, [sel]);

  const changed = () => {
    setAdded(false);
    setCopied(false);
  };
  const select = useCallback((i: number, focus = false) => {
    const j = (i + FITTING_TOPS.length) % FITTING_TOPS.length;
    setSel(j);
    setAdded(false);
    setCopied(false);
    if (focus) (refs.current[j]?.isConnected ? refs.current[j] : pickerRefs.current[j])?.focus();
  }, []);

  const turn = () => {
    if (mode === "3d") return mannequin.current?.turn();
    if (turning) return;
    if (reduced()) return setView((v) => (v === "front" ? "back" : "front"));
    setTurning(true);
    window.setTimeout(() => setView((v) => (v === "front" ? "back" : "front")), 225);
    window.setTimeout(() => setTurning(false), 450);
  };

  const random = () => {
    const pick = (n: number, not: number) => (n < 2 ? 0 : (not + 1 + Math.floor(Math.random() * (n - 1))) % n);
    select(pick(FITTING_TOPS.length, sel));
    setShoe(pick(FITTING_SHOES.length, shoe));
    setBottom(BOTTOMS[pick(BOTTOMS.length, BOTTOMS.findIndex((b) => b.id === bottom))].id);
  };

  const addOutfit = () => {
    const a = add({ slug: top.slug, color: top.color, size: topSize });
    const b = add({ slug: pair.slug, color: pair.color, size: shoeSize });
    if (a || b) setAdded(true);
  };

  const ask = () => {
    const text = t.fitting.whatsapp({
      top: `${topName} — taille ${topSize} — ${formatPrice(priceOf(topP))}`,
      shoes: `${pairName} — pointure ${shoeSize} — ${formatPrice(priceOf(pairP))}`,
      bottom: bottomInfo.label.toLowerCase(),
      url: window.location.href,
    });
    window.open(whatsappUrl(text), "_blank", "noopener,noreferrer");
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {}
  };

  const prices = [priceOf(topP), priceOf(pairP)];
  const totalPrice = prices.includes(null) ? null : prices.reduce<number>((s, v) => s + (v ?? 0), 0);
  const topColors = topP.colors.length > 1 ? topP.colors : [];
  const label = "text-[11px] tracking-[0.12em] text-br-mute uppercase";
  const shownView = mode === "3d" ? view3d : view;
  const hasBack = !!topP.photos[top.color]?.back;

  return (
    <div className="min-h-svh bg-br-bg-looks">
      <SubHeader back={{ href: BASE, label: t.product.back }} />
      <div className="mt-2 px-5 text-center">
        <h1 className="m-0 font-br-serif text-[44px] leading-none font-normal italic md:text-[54px]">{t.fitting.title}</h1>
        <p className="m-0 mx-auto mt-2 max-w-[460px] text-xs leading-relaxed text-br-mute">{t.fitting.sub}</p>
      </div>

      <div className="mx-auto grid max-w-[1440px] gap-6 px-5 pt-6 pb-20 md:px-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        {/* ── The cabin ── */}
        <div className="min-w-0">
          <div className="mg-cabin relative overflow-hidden rounded-xl shadow-[inset_0_0_0_1px_rgba(0,0,0,.05)]">
            {/* Rod */}
            <div aria-hidden="true" className="absolute inset-x-3 top-3 z-[6] h-1.5 rounded-full bg-[linear-gradient(180deg,#D9D6CF,#9E9A92)] shadow-[0_2px_3px_rgba(0,0,0,.15)]" />
            {/* Mode: 3D mannequin or the row of silhouettes */}
            <div role="radiogroup" aria-label={t.fitting.mode} className="absolute top-7 left-4 z-[6] flex rounded-full bg-white/85 p-0.5 text-[11px] shadow-[0_2px_8px_rgba(0,0,0,.08)] lg:left-14">
              {(["3d", "silhouettes"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} className={`min-h-9 rounded-full px-3 transition-colors ${mode === m ? "bg-br-ink text-br-bg" : "text-br-ink hover:bg-white"}`}>
                  {m === "3d" ? t.fitting.mode3d : t.fitting.modeRow}
                </button>
              ))}
            </div>
            {mode === "3d" ? (
              <div className="relative z-[2] h-[500px] md:h-[600px]">
                <Mannequin3D
                  ref={mannequin}
                  topFront={photoUrl(photoFor(top.slug, top.color))!}
                  topBack={hasBack ? photoUrl(photoFor(top.slug, top.color, "back")) : null}
                  topKind={topP.category === "hoodies" ? "hoodie" : "tshirt"}
                  shoes={photoUrl(photoFor(pair.slug, pair.color))!}
                  bottomHex={bottomInfo.hex}
                  label={t.fitting.mannequinLabel(topName, bottomInfo.label.toLowerCase(), pairName)}
                  onView={setView3d}
                  onError={() => setMode("silhouettes")}
                />
              </div>
            ) : (
            <div ref={scroller} className="br-scroll relative z-[2] overflow-x-auto px-6 lg:px-10">
              <div className="flex min-w-max items-end justify-center gap-1.5 pt-28 pb-10" role="radiogroup" aria-label={t.fitting.tops}>
                {FITTING_TOPS.map((l, i) => {
                  const d = Math.abs(i - sel);
                  const on = d === 0;
                  const p = productBySlug(l.slug)!;
                  const name = displayName(p, l.color);
                  return (
                    <button
                      key={key(l)}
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
                      className="br-look relative flex w-[150px] origin-bottom flex-col items-center"
                      style={{
                        transform: `scale(${on ? 1.28 : Math.max(0.62, 0.82 - 0.06 * d)})`,
                        opacity: on ? 1 : Math.max(0.2, 0.55 - 0.1 * d),
                        filter: on ? "drop-shadow(0 18px 18px rgba(0,0,0,.16))" : "grayscale(.45)",
                        margin: `0 ${on ? 44 : 0}px`,
                        zIndex: on ? 3 : 1,
                      }}
                    >
                      <div className={`flex flex-col items-center ${on && turning ? "br-turning" : ""}`}>
                        <div className="relative z-[1] w-[150px]">
                          <ProductImage slug={l.slug} color={l.color} view={view} label={name} aspect="aspect-[200/215]" sizes="190px" priority={d <= 1} />
                        </div>
                        <div className="-mt-[38px] w-[116px]">
                          <Trousers color={bottomInfo.hex} back={view === "back"} />
                        </div>
                        <div className="-mt-[18px] w-[92px]" style={{ transform: view === "back" ? "scaleX(-1)" : undefined }}>
                          <ProductImage slug={pair.slug} color={pair.color} label={on ? pairName : ""} aspect="aspect-[3/2]" sizes="140px" />
                        </div>
                      </div>
                      {/* Floor shadow */}
                      <span aria-hidden="true" className="absolute -bottom-2 left-1/2 h-3 w-[110px] -translate-x-1/2 rounded-[50%] bg-black/15 blur-[3px]" />
                    </button>
                  );
                })}
              </div>
            </div>
            )}
            {/* Curtains: open on arrival, then stay as the cabin frame */}
            <div aria-hidden="true" className="mg-curtain mg-curtain-l pointer-events-none absolute inset-y-0 left-0 z-[5] w-[52%]" />
            <div aria-hidden="true" className="mg-curtain mg-curtain-r pointer-events-none absolute inset-y-0 right-0 z-[5] w-[52%]" />
            {/* Turn + label of the view */}
            <div className="absolute right-4 bottom-3 z-[6] flex items-center gap-2 lg:right-14">
              <span className="text-[11px] tracking-[0.12em] text-br-mute uppercase" aria-live="polite">
                {shownView === "front" ? t.fitting.front : t.fitting.back}
              </span>
              <button type="button" onClick={turn} aria-label={t.fitting.turnLabel(shownView)} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white/90 px-3.5 text-xs shadow-[0_2px_8px_rgba(0,0,0,.1)] hover:bg-white">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" />
                  <path d="M18 3v4h-4M6 21v-4h4" />
                </svg>
                {t.fitting.turn}
              </button>
            </div>
          </div>
          {mode === "3d" && (
            <div role="radiogroup" aria-label={t.fitting.tops} className="br-scroll mt-3 flex gap-2 overflow-x-auto pb-1">
              {FITTING_TOPS.map((l, i) => {
                const p = productBySlug(l.slug)!;
                const on = i === sel;
                return (
                  <button
                    key={key(l)}
                    ref={(el) => {
                      pickerRefs.current[i] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    aria-label={t.fitting.topLabel(displayName(p, l.color))}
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
                    className={`w-[78px] shrink-0 rounded-md bg-white p-1.5 transition-shadow ${on ? "shadow-[0_0_0_2px_#111]" : "shadow-[0_0_0_1px_#E2E2DE] hover:shadow-[0_0_0_1px_#111]"}`}
                  >
                    <ProductImage slug={l.slug} color={l.color} label="" sizes="78px" />
                  </button>
                );
              })}
            </div>
          )}
          <p className="m-0 mt-3 text-xs text-br-mute">{mode === "3d" ? t.fitting.hint3d : t.fitting.hint}</p>
        </div>

        {/* ── The outfit ── */}
        <aside className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="m-0 font-br-serif text-2xl">{t.fitting.look}</p>
            <button type="button" onClick={random} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#D6D6D2] bg-white px-3.5 text-xs hover:border-br-ink">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
              {t.fitting.random}
            </button>
          </div>

          {/* Top */}
          <section className="grid gap-3 rounded-md bg-white p-3 shadow-[0_10px_24px_rgba(0,0,0,.06)]" aria-label={t.fitting.tops}>
            <a href={productHref(top.slug, top.color)} className="flex items-center gap-3 no-underline">
              <div className="w-[64px] shrink-0 rounded bg-br-card p-1.5">
                <ProductImage slug={top.slug} color={top.color} label={topName} sizes="64px" />
              </div>
              <div className="min-w-0">
                <div className={label}>{t.fitting.tops}{topP.brand ? ` · ${topP.brand}` : ""}</div>
                <div className="text-[13px]">{topName}</div>
                <div className="mt-0.5 text-xs text-br-mute">{formatPrice(priceOf(topP))}</div>
              </div>
            </a>
            {topColors.length > 0 && (
              <div role="radiogroup" aria-label={t.fitting.color} className="flex items-center gap-0.5">
                {topColors.map((c) => {
                  const on = c === top.color;
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={COLORS[c].fr}
                      onClick={() => select(FITTING_TOPS.findIndex((it) => it.slug === top.slug && it.color === c))}
                      className="grid size-10 place-items-center"
                    >
                      <span
                        className="block size-4 rounded-full transition-[box-shadow,transform] duration-200"
                        style={{ background: COLORS[c].hex, boxShadow: on ? "0 0 0 2px #fff, 0 0 0 3.5px #111" : "inset 0 0 0 1px rgba(0,0,0,.15)", transform: on ? "scale(1.15)" : "none" }}
                      />
                    </button>
                  );
                })}
                <span className="ml-1 text-[11px] tracking-[0.1em] text-br-mute uppercase">{COLORS[top.color].fr}</span>
              </div>
            )}
            <Chips label={t.fitting.size} values={TOP_SIZES} value={topSize} onChange={(v) => (setTopSize(v), changed())} />
          </section>

          {/* Bottom (styling only) */}
          <section className="grid gap-2 rounded-md bg-white p-3 shadow-[0_10px_24px_rgba(0,0,0,.06)]" aria-label={t.fitting.bottoms}>
            <div className="flex items-baseline justify-between gap-2">
              <span className={label}>{t.fitting.bottoms}</span>
              <span className="text-[11px] text-br-mute">{t.fitting.bottomsNote}</span>
            </div>
            <div role="radiogroup" aria-label={t.fitting.bottoms} className="flex flex-wrap gap-1.5">
              {BOTTOMS.map((b) => {
                const on = b.id === bottom;
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => (setBottom(b.id), changed())}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs transition-colors ${on ? "border-br-ink bg-br-ink text-br-bg" : "border-[#D6D6D2] bg-white hover:border-br-ink"}`}
                  >
                    <span aria-hidden="true" className="block size-3 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,.4)]" style={{ background: b.hex }} />
                    {b.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Shoes */}
          <section className="grid gap-3 rounded-md bg-white p-3 shadow-[0_10px_24px_rgba(0,0,0,.06)]" aria-label={t.fitting.shoes}>
            <div className="flex items-baseline justify-between gap-2">
              <span className={label}>{t.fitting.shoes}{pairP.brand ? ` · ${pairP.brand}` : ""}</span>
              <span className="text-xs text-br-mute">{formatPrice(priceOf(pairP))}</span>
            </div>
            <div role="radiogroup" aria-label={t.fitting.shoes} className="grid grid-cols-3 gap-2">
              {FITTING_SHOES.map((s, i) => {
                const p = productBySlug(s.slug)!;
                const on = i === shoe;
                return (
                  <button
                    key={key(s)}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={t.fitting.shoeLabel(displayName(p, s.color))}
                    onClick={() => (setShoe(i), changed())}
                    className={`rounded-md bg-br-card p-1.5 transition-shadow ${on ? "shadow-[0_0_0_2px_#111]" : "shadow-[0_0_0_1px_#E2E2DE] hover:shadow-[0_0_0_1px_#111]"}`}
                  >
                    <ProductImage slug={s.slug} color={s.color} label="" aspect="aspect-[3/2]" sizes="96px" />
                  </button>
                );
              })}
            </div>
            <a href={productHref(pair.slug, pair.color)} className="text-[13px] no-underline">
              {pairName}
            </a>
            <Chips label={t.fitting.shoeSize} values={SHOE_SIZES} value={shoeSize} onChange={(v) => (setShoeSize(v), changed())} />
          </section>

          <button type="button" onClick={addOutfit} className="min-h-12 rounded-full bg-br-ink text-[13px] font-medium text-br-bg">
            {added ? t.fitting.added : totalPrice === null ? t.fitting.add : `${t.fitting.add} · ${formatPrice(totalPrice)}`}
          </button>
          <button type="button" onClick={ask} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-br-ink bg-white text-[13px] font-medium">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2s.2-1.1.1-1.2-.2-.2-.4-.3z" />
            </svg>
            {t.fitting.ask}
          </button>
          <button type="button" onClick={share} className="min-h-11 text-xs text-br-mute underline underline-offset-2" aria-live="polite">
            {copied ? t.fitting.copied : t.fitting.share}
          </button>
        </aside>
      </div>
    </div>
  );
}
