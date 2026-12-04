"use client";
/**
 * The rack is the menu.
 *
 * Desktop (≥ 768 px): metal rail with end caps, 8 pieces on hangers overlapping slightly, each with a
 * tilted kraft price tag. Idle: gentle sway (±1.2°, 5.5 s, offset per piece). Hover / focus: the piece
 * comes forward (scale 1.16, −10 px, stronger shadow), neighbours move 22 px away at 75 % opacity;
 * progress bar + "03 / 08" counter. Click: the piece swings once, then its product page opens
 * (cross-document view transition on the garment). Keyboard: one tab stop (roving tabindex),
 * ←/→ change piece, Enter opens.
 *
 * Phone: curved rail, horizontal swipe with scroll-snap, the centre piece is bigger, the pieces
 * swing in proportion to the swipe speed. Tap a piece to centre it, tap again (or "See the piece") to open.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { COLORS, displayName, productBySlug, RACK } from "@/lib/demos/brume/catalog";
import { formatDH, productHref } from "@/lib/demos/brume/url";
import { KraftTag, Rail } from "./Chrome";
import { GarmentVisual } from "./Garment";
import { useShop } from "./Shop";

export const PIECES = RACK.map((r) => ({ ...r, product: productBySlug(r.slug)! }));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
  hover: number;
  setHover: (i: number) => void;
  /** Attract mode: open the piece in place (no navigation). */
  onOpenInline?: (i: number) => void;
};

/** Opens a piece: swing once, then follow the link (a real navigation, for the view transition). */
function useOpen(onOpenInline?: (i: number) => void) {
  const [swing, setSwing] = useState(-1);
  const bypass = useRef(false);
  const open = (i: number, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (bypass.current) {
      bypass.current = false;
      return; // second, programmatic click: let the browser navigate
    }
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const a = e.currentTarget;
    if (onOpenInline) return onOpenInline(i);
    if (reduced()) {
      bypass.current = true;
      a.click();
      return;
    }
    setSwing(i);
    window.setTimeout(() => {
      bypass.current = true;
      a.click();
    }, 520);
  };
  return { swing, open };
}

export function DesktopRack({ hover, setHover, onOpenInline }: Props) {
  const { t, lang } = useShop();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const { swing, open } = useOpen(onOpenInline);
  const money = (v: number) => formatDH(v, t.locale);
  const n = PIECES.length;

  const move = (i: number) => {
    const j = (i + n) % n;
    setActive(j);
    setHover(j);
    refs.current[j]?.focus();
  };

  return (
    <div className="hidden md:block">
      <div className="relative mx-auto w-[92%]">
        <Rail className="-mx-5" />
        <div className="-mt-3.5 flex justify-center px-5" role="group" aria-label={t.home.rackKeys} onMouseLeave={() => setHover(-1)}>
          {PIECES.map((p, i) => {
            const on = i === hover;
            const shift = hover < 0 || on ? 0 : i < hover ? -22 : 22;
            const name = displayName(p.product, p.color, lang);
            return (
              <a
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                href={productHref(p.slug, p.color)}
                aria-label={`${name}, ${money(p.product.price)}`}
                tabIndex={i === active ? 0 : -1}
                onMouseEnter={() => setHover(i)}
                onFocus={() => {
                  setActive(i);
                  setHover(i);
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) setHover(-1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                    e.preventDefault();
                    move(i + 1);
                  } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                    e.preventDefault();
                    move(i - 1);
                  } else if (e.key === "Home") {
                    e.preventDefault();
                    move(0);
                  } else if (e.key === "End") {
                    e.preventDefault();
                    move(n - 1);
                  }
                }}
                onClick={(e) => open(i, e)}
                className="br-piece relative -mx-[clamp(14px,1.8vw,26px)] block w-[clamp(118px,13.2vw,190px)] no-underline"
                style={{
                  transform: `translate(${shift}px, ${on ? -10 : 0}px) scale(${on ? 1.16 : 1})`,
                  opacity: hover < 0 || on ? 1 : 0.75,
                  zIndex: on ? 20 : 10 - Math.abs(i - 3),
                  filter: on ? "drop-shadow(0 22px 22px rgba(0,0,0,.22))" : "drop-shadow(0 10px 10px rgba(0,0,0,.12))",
                }}
              >
                <div className={swing === i ? "br-swing" : "br-sway"} style={swing === i ? undefined : { animationDelay: `-${((i * 0.71) % 5.5).toFixed(2)}s` }}>
                  {/* Only the opening piece carries the view-transition name (it must be unique on the page) */}
                  <div style={{ viewTransitionName: swing === i ? "br-garment" : undefined }}>
                    <GarmentVisual slug={p.slug} colorId={p.color} kind={p.product.kind} zip={p.product.zip} color={COLORS[p.color].hex} label={name} sizes="190px" priority={i < 4} />
                  </div>
                  <KraftTag price={money(p.product.price)} className="top-[30%] left-[17%]" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MobileRack({ onOpenInline }: { onOpenInline?: (i: number) => void }) {
  const { t, lang } = useShop();
  const scroller = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState(1);
  const [tilt, setTilt] = useState(0);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const { swing, open } = useOpen(onOpenInline);
  const money = (v: number) => formatDH(v, t.locale);

  // Centre piece + swing proportional to the swipe speed (decays back to rest)
  useEffect(() => {
    const el = scroller.current;
    if (!el || reduced()) return;
    let last = el.scrollLeft;
    let lastT = performance.now();
    let v = 0;
    let raf = 0;
    const frame = () => {
      v *= 0.86; // damping
      setTilt(Math.abs(v) < 0.05 ? 0 : Math.max(-9, Math.min(9, v * 9)));
      if (Math.abs(v) >= 0.05) raf = requestAnimationFrame(frame);
      else raf = 0;
    };
    const onScroll = () => {
      const now = performance.now();
      const dv = (el.scrollLeft - last) / Math.max(8, now - lastT); // px per ms
      v = v * 0.5 + dv * 0.5;
      last = el.scrollLeft;
      lastT = now;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    links.current.forEach((a, i) => {
      if (!a) return;
      const c = a.offsetLeft + a.offsetWidth / 2;
      if (Math.abs(c - mid) < bestD) {
        bestD = Math.abs(c - mid);
        best = i;
      }
    });
    setCenter(best);
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    // Start on the 2nd piece, as in the mock-up
    const a = links.current[1];
    if (a) el.scrollLeft = a.offsetLeft + a.offsetWidth / 2 - el.clientWidth / 2;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [measure]);

  const p = PIECES[center];

  return (
    <div className="md:hidden">
      <div className="relative mt-4 h-[280px]">
        <svg viewBox="0 0 390 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full" aria-hidden="true">
          <path d="M-10 6 Q195 34 400 6" fill="none" stroke="#A9A9A7" strokeWidth="2.5" />
        </svg>
        <div ref={scroller} className="br-scroll absolute inset-0 flex snap-x snap-mandatory overflow-x-auto px-[calc(50%-75px)] pt-1" role="group" aria-label={t.home.rackKeys}>
          {PIECES.map((q, i) => {
            const name = displayName(q.product, q.color, lang);
            const d = i - center;
            const on = d === 0;
            return (
              <a
                key={i}
                ref={(el) => {
                  links.current[i] = el;
                }}
                href={productHref(q.slug, q.color)}
                aria-label={`${name}, ${money(q.product.price)}`}
                onClick={(e) => {
                  if (!on) {
                    e.preventDefault();
                    e.currentTarget.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", inline: "center", block: "nearest" });
                    return;
                  }
                  open(i, e);
                }}
                className="br-piece relative -mx-[17px] block w-[150px] shrink-0 snap-center no-underline"
                style={{
                  // Curved rail: pieces further from the centre hang a bit higher / tilted
                  transform: `translateY(${Math.min(2, Math.abs(d)) * -8 + (on ? 12 : 4)}px) rotate(${(on ? 0 : -d * 2) + tilt * (1 - Math.min(1, Math.abs(d) * 0.25))}deg) scale(${on ? 1.12 : 1})`,
                  zIndex: on ? 5 : 3 - Math.min(2, Math.abs(d)),
                  filter: "drop-shadow(0 16px 14px rgba(0,0,0,.14))",
                }}
              >
                <div className={swing === i ? "br-swing" : undefined} style={{ viewTransitionName: swing === i ? "br-garment" : undefined }}>
                  <GarmentVisual slug={q.slug} colorId={q.color} kind={q.product.kind} zip={q.product.zip} color={COLORS[q.color].hex} label={name} sizes="150px" priority={Math.abs(d) <= 1} />
                </div>
                {on && <KraftTag price={money(q.product.price)} className="top-[27%] left-[15%]" />}
              </a>
            );
          })}
        </div>
      </div>
      <div className="mt-2 flex flex-col gap-4 px-5">
        <div className="flex justify-between gap-4">
          <p className="m-0 max-w-[160px] text-xs leading-normal text-br-mute">{t.home.hintTouch}</p>
          <div className="max-w-[170px] text-right">
            <p className="m-0 text-xs leading-normal text-br-mute">{t.home.pitch}</p>
            <a href="#nouveautes" className="inline-flex min-h-11 items-center text-xs">
              {t.home.seeCollection}
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2.5 text-xs text-br-mute" aria-live="polite">
          <span className="text-br-ink">{String(center + 1).padStart(2, "0")}</span>
          <div className="relative h-0.5 flex-1 bg-[#DEDCD6]">
            <div className="absolute inset-y-0 left-0 bg-br-ink transition-[width] duration-300" style={{ width: `${((center + 1) / PIECES.length) * 100}%` }} />
          </div>
          <span>{t.home.count(PIECES.length)}</span>
        </div>
        <a
          href={productHref(p.slug, p.color)}
          onClick={(e) => open(center, e)}
          className="flex min-h-[52px] items-center justify-center rounded-full bg-br-ink text-sm font-medium text-br-bg-mobile no-underline hover:text-br-bg-mobile"
        >
          {t.home.seePiece}
        </a>
      </div>
    </div>
  );
}
