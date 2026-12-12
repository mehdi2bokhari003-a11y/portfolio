"use client";
/**
 * Shop home (art direction: grey-white, heavy black grotesque like the BMH logo, black bands):
 * header, best-sellers on the rack (signature), categories band, story, services, weekly arrivals,
 * filterable catalogue, fitting room, Instagram, footer.
 */
import { useState } from "react";
import { BASE } from "@/lib/demos/magasin/url";
import { Footer, Header } from "./Chrome";
import { DesktopRack, getPieces, MobileRack } from "./Rack";
import { CategoryBand, Services, Story } from "./Editorial";
import { Arrivals, Catalog, FittingTeaser, Instagram } from "./Sections";
import { useShop } from "./Shop";

export function Home() {
  const { t } = useShop();
  const [hover, setHover] = useState(-1);
  const n = getPieces().length;

  return (
    <div className="min-h-svh bg-br-bg-mobile md:bg-br-bg">
      <Header />
      {/* Best-sellers: the big title, then the rack */}
      <div className="mx-auto max-w-[1360px] px-5 pt-5 md:px-10 md:pt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="m-0 text-[10px] tracking-[0.24em] text-br-mute uppercase md:text-[11px]">{t.home.bestKick}</p>
            <h1 className="m-0 mt-2 font-br-logo text-[clamp(38px,8.8vw,128px)] whitespace-nowrap leading-[0.86] font-normal tracking-[-0.035em] uppercase">{t.home.bestTitle}</h1>
          </div>
          <p className="m-0 hidden shrink-0 pb-2 text-right text-[11px] leading-relaxed tracking-[0.2em] uppercase md:block">
            {t.home.bestSub}
            <br />
            <span className="text-br-mute">{t.home.count(n)}</span>
          </p>
        </div>
      </div>

      <section aria-label={t.home.rackLabel} className="mx-auto max-w-[1360px] md:px-10 md:pt-6">
        <DesktopRack hover={hover} setHover={setHover} />
        <MobileRack />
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
            <a href={`${BASE}#catalogue`} className="inline-flex min-h-11 items-center text-[13px]">
              {t.home.seeCatalog}
            </a>
          </div>
        </div>
      </section>

      <div className="bg-br-bg">
        <CategoryBand />
        <Story />
        <Services />
        <Arrivals />
        <Catalog />
        <FittingTeaser />
        <Instagram />
        <Footer />
      </div>
    </div>
  );
}
