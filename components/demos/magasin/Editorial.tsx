"use client";
/**
 * Editorial blocks of the home, after the best-sellers rack (art direction: black bands, heavy uppercase
 * grotesque like the BMH logo, square buttons): categories band, story with a photo, services strip.
 */
import { CATEGORIES, CATEGORY_LABEL, type Category, PRODUCTS } from "@/lib/demos/magasin/catalog";
import { SITE } from "@/lib/demos/magasin/shop";
import { useShop } from "./Shop";

/** Asks the catalogue to show one category (it listens), then scrolls to it. */
export const CATEGORY_EVENT = "mg:category";
const showCategory = (c: Category) => window.dispatchEvent(new CustomEvent<Category>(CATEGORY_EVENT, { detail: c }));

/** Photo of a category tile: chosen in the admin, else the first product photo. */
function categoryPhoto(c: Category) {
  if (SITE.categoryPhotos[c]) return SITE.categoryPhotos[c];
  const p = PRODUCTS.find((x) => x.category === c);
  const f = p && p.photos[p.colors[0]]?.front;
  return !f ? "" : f.startsWith("data:") ? f : `/demos/magasin/products/${f}-600.webp`;
}

export function CategoryBand() {
  const { t } = useShop();
  return (
    <section aria-label={t.home.shopBy} className="mt-14 bg-br-ink text-white md:mt-16">
      <div className="br-scroll mx-auto flex max-w-[1360px] snap-x snap-mandatory gap-3 overflow-x-auto px-5 py-5 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-10 md:py-7">
        {CATEGORIES.map((c) => {
          const n = PRODUCTS.filter((p) => p.category === c).length;
          return (
            <a
              key={c}
              href="#catalogue"
              onClick={() => showCategory(c)}
              className="group flex w-[78vw] max-w-[320px] shrink-0 snap-start items-center gap-4 text-white no-underline hover:text-white md:w-auto md:max-w-none"
            >
              <span className="block size-24 shrink-0 overflow-hidden bg-[#222] md:size-32">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={categoryPhoto(c)} alt="" loading="lazy" className="size-full object-cover grayscale transition-[transform,filter] duration-500 group-hover:scale-105 group-hover:grayscale-0" />
              </span>
              <span className="flex flex-col gap-2">
                <span className="font-br-logo text-xl tracking-[-0.01em] uppercase md:text-2xl">{CATEGORY_LABEL[c]}</span>
                <span className="text-[11px] tracking-[0.2em] text-white/60 uppercase">{t.home.results(n)}</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] uppercase underline decoration-white/40 underline-offset-4 group-hover:decoration-white">
                  {t.home.shopCat} <span aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Story() {
  const { t } = useShop();
  return (
    <section className="bg-[#E9E9E6]" aria-labelledby="mg-story">
      <div className="mx-auto grid max-w-[1360px] items-center gap-6 md:grid-cols-[1.1fr_1fr] md:gap-0 md:px-10">
        <div className="px-5 pt-10 md:px-0 md:py-16 md:pr-10">
          <p className="m-0 text-[10px] tracking-[0.24em] text-br-mute uppercase md:text-[11px]">{t.home.storyKick}</p>
          <h2 id="mg-story" className="m-0 mt-3 font-br-logo text-[clamp(34px,5.6vw,72px)] leading-[0.92] font-normal tracking-[-0.03em] uppercase">
            {t.home.storyTitle}
          </h2>
          <p className="m-0 mt-4 max-w-[440px] text-[13px] leading-relaxed text-[#444] md:text-sm">{t.home.storyText}</p>
          <a href="#arrivages" className="mt-6 inline-flex min-h-12 items-center bg-br-ink px-6 text-[11px] font-medium tracking-[0.2em] text-white uppercase no-underline hover:bg-[#333] hover:text-white">
            {t.home.storyCta}
          </a>
        </div>
        <div className="relative h-[420px] overflow-hidden md:h-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={SITE.storyPhoto || "/demos/magasin/insta/cap07.webp"} alt="" loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_40%]" />
          <span aria-hidden="true" className="absolute right-4 bottom-4 font-br-logo text-[11px] tracking-[0.2em] text-white uppercase">Tanger · MA</span>
        </div>
      </div>
    </section>
  );
}

const ICONS: Record<string, string> = {
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  cash: "M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 10v4M18 10v4",
  ruler: "M3 15 15 3l6 6L9 21zM7 11l2 2M10 8l2 2M13 5l2 2",
  chat: "M4 20l1.5-4A8 8 0 1 1 9 19.5z",
};

export function Services() {
  const { t } = useShop();
  return (
    <section aria-label="Services" className="border-b border-br-line">
      <ul className="m-0 mx-auto grid max-w-[1360px] list-none grid-cols-2 gap-x-4 gap-y-5 px-5 py-6 md:grid-cols-4 md:px-10 md:py-5">
        {t.home.services.map((s) => (
          <li key={s.icon} className="flex items-center gap-3 text-[10px] leading-snug tracking-[0.16em] uppercase md:justify-center md:text-[11px]">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
              <path d={ICONS[s.icon]} />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
