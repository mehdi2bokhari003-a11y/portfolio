"use client";
/** Shop home: header, the rack (signature), weekly arrivals, filterable catalogue, fitting room, Instagram, footer. */
import { useState } from "react";
import { BASE } from "@/lib/demos/magasin/url";
import { Footer, Header } from "./Chrome";
import { DesktopRack, MobileRack, PIECES } from "./Rack";
import { Arrivals, Catalog, FittingTeaser, Instagram } from "./Sections";
import { useShop } from "./Shop";

export function Home() {
  const { t } = useShop();
  const [hover, setHover] = useState(-1);
  const n = PIECES.length;

  return (
    <div className="min-h-svh bg-br-bg-mobile md:bg-br-bg">
      <Header />
      <p className="m-0 hidden text-center text-xs tracking-[0.16em] text-br-mute uppercase md:block">{t.home.kicker}</p>

      <section aria-label={t.home.rackLabel} className="mx-auto max-w-[1360px] md:px-10 md:pt-11">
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
        <Arrivals />
        <Catalog />
        <FittingTeaser />
        <Instagram />
        <Footer />
      </div>
    </div>
  );
}
