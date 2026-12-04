"use client";
/**
 * BRUME home: header, the rack (signature), lookbook, new in, newsletter, giant footer.
 *
 * Attract mode (?attract=1, portfolio card preview): a ~14 s loop through the real functions —
 * hover 3 pieces, open a hoodie (in place: the URL never changes), 2 colour changes, a size change,
 * add to bag, back to the rack. Bag kept in memory only, pauses while the tab is hidden,
 * stops at the first interaction, off with reduced motion.
 */
import { useEffect, useRef, useState } from "react";
import { productBySlug, type ColorId } from "@/lib/demos/brume/catalog";
import { Footer, Header, Logo } from "./Chrome";
import { DesktopRack, MobileRack, PIECES } from "./Rack";
import { type ProductHandle, ProductView } from "./ProductView";
import { Lookbook, Newsletter, NewIn } from "./Sections";
import { useShop } from "./Shop";

export function Home() {
  const { t, attract, clear } = useShop();
  const [hover, setHover] = useState(-1);
  // `round` keys the inline product: every loop starts from a fresh view (first colour, no leftover layer)
  const [inline, setInline] = useState<{ slug: string; color: ColorId; round: number } | null>(null);
  const product = useRef<ProductHandle>(null);

  useEffect(() => {
    if (!attract || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stopped = false;
    const timers: number[] = [];
    // Waits `ms` of VISIBLE time (pauses while the tab is hidden)
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        let left = ms;
        const tick = () => {
          if (stopped) return;
          if (!document.hidden) left -= 100;
          if (left <= 0) resolve();
          else timers.push(window.setTimeout(tick, 100));
        };
        timers.push(window.setTimeout(tick, 100));
      });
    // Colour changes wait for the previous reveal (600 ms + fallback 650 ms) to be over
    const COLOR_GAP = 1100;
    let round = 0;
    const run = async () => {
      await wait(900);
      while (!stopped) {
        round += 1;
        clear();
        for (const i of [1, 2, 6]) {
          setHover(i);
          await wait(900);
          if (stopped) return;
        }
        setHover(-1);
        setInline({ slug: "hoodie", color: "brume", round });
        await wait(1500);
        if (stopped) return;
        product.current?.setColor("atlantique");
        await wait(COLOR_GAP);
        if (stopped) return;
        product.current?.setColor("orange-brule");
        await wait(COLOR_GAP);
        if (stopped) return;
        product.current?.setSize("L");
        await wait(800);
        if (stopped) return;
        product.current?.add();
        await wait(2400);
        if (stopped) return;
        setInline(null);
        await wait(1300);
      }
    };
    const stop = () => {
      stopped = true;
      timers.forEach((id) => window.clearTimeout(id));
      events.forEach((e) => window.removeEventListener(e, stop));
      document.documentElement.classList.remove("demo-attract");
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    run();
    return stop;
  }, [attract, clear]);

  const n = PIECES.length;
  const inlineProduct = inline ? productBySlug(inline.slug) : null;

  return (
    <div className="min-h-svh bg-br-bg-mobile md:bg-br-bg">
      <Header />
      <p className="m-0 hidden text-center text-xs tracking-[0.16em] text-br-mute uppercase md:block">{t.home.kicker}</p>

      <section aria-label={t.home.rackLabel} className="mx-auto max-w-[1360px] md:px-10 md:pt-11">
        <DesktopRack hover={hover} setHover={setHover} onOpenInline={attract ? () => setInline({ slug: "hoodie", color: "brume", round: -1 }) : undefined} />
        <MobileRack onOpenInline={attract ? () => setInline({ slug: "hoodie", color: "brume", round: -1 }) : undefined} />
        <div className="mt-14 hidden items-end justify-between gap-6 border-b border-br-line pb-7 md:flex">
          <div className="max-w-[280px]">
            <div className="relative mb-3 h-0.5 bg-br-line">
              <div className="absolute inset-y-0 left-0 bg-br-ink transition-[width] duration-300" style={{ width: hover < 0 ? "12%" : `${Math.round(((hover + 1) / n) * 100)}%` }} />
            </div>
            <p className="m-0 text-xs leading-normal text-br-mute">
              {t.home.hint}{" "}
              <span className="text-br-ink" aria-live="polite">
                {hover < 0 ? t.home.count(n) : t.home.counter(hover + 1, n)}
              </span>
            </p>
          </div>
          <div className="max-w-[300px] text-right">
            <p className="m-0 mb-2 text-xs leading-normal text-br-mute">{t.home.pitch}</p>
            <a href="#nouveautes" className="inline-flex min-h-11 items-center text-[13px]">
              {t.home.seeCollection}
            </a>
          </div>
        </div>
      </section>

      <div className="bg-br-bg">
        <Lookbook />
        <NewIn />
        <Newsletter />
        <Footer />
      </div>

      {/* Attract mode only: the product opened in place (no navigation, no URL change) */}
      {inline && inlineProduct && (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-br-bg">
          <header className="mx-auto grid max-w-[1360px] grid-cols-3 items-center px-5 py-2 md:px-10 md:py-3.5">
            <button type="button" onClick={() => setInline(null)} aria-label={t.product.back} className="grid size-11 place-items-center rounded-full border border-[#DADAD6]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <div className="text-center">
              <Logo />
            </div>
          </header>
          <ProductView key={inline.round} ref={product} product={inlineProduct} initialColor={inline.color} inline />
        </div>
      )}
    </div>
  );
}
