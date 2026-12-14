"use client";
/**
 * Under the hero: what the agency promises (4 short guarantees), then the 6 categories as photo
 * tiles with their lowest price and number of cars. A tile filters the list of cars below and
 * scrolls to it.
 */
import { CATEGORIES, type Category, FLEET } from "@/lib/demos/straitdrive/fleet";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { useI18n } from "./I18n";

const ICONS = [
  // Pick-up place
  "M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  // Deposit
  "M12 3 4 6v6c0 4.4 3.4 8.2 8 9 4.6-.8 8-4.6 8-9V6l-8-3Z M9 12l2 2 4-4",
  // Pay at the desk
  "M3 7h18v10H3z M3 10h18 M7 14h3",
  // WhatsApp help
  "M4 20l1.4-4.2A8 8 0 1 1 8.6 19L4 20Z M9 10h6 M9 13.5h4",
];

const summary = (cat: Category) => {
  const cars = FLEET.filter((c) => c.category === cat);
  return { count: cars.length, from: Math.min(...cars.map((c) => c.price)) };
};

type Props = { onPick: (cat: Category) => void };

export function Categories({ onPick }: Props) {
  const { t } = useI18n();
  const money = (v: number) => formatDH(v, t.locale);
  return (
    <>
      <section aria-label={t.trust.label} className="border-b border-sd-line bg-white px-4 py-6 md:px-14">
        <ul className="mx-auto grid max-w-[1328px] list-none gap-x-8 gap-y-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {t.trust.items.map((it, i) => (
            <li key={it.title} className="flex items-start gap-3">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-6 shrink-0 fill-none stroke-sd-accent-ink" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[i]} />
              </svg>
              <div>
                <p className="m-0 font-sd-display text-base font-bold">{it.title}</p>
                <p className="m-0 mt-0.5 text-sm text-sd-mute">{it.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="categories" aria-labelledby="sd-cats" className="px-4 pt-16 md:px-14 md:pt-[88px]">
        <div className="mx-auto max-w-[1328px]">
          <p className="m-0 mb-3 text-[13px] font-semibold tracking-[.14em] text-sd-accent-ink uppercase">{t.cats.kick}</p>
          <h2 id="sd-cats" className="m-0 font-sd-display text-4xl leading-[1.02] font-bold tracking-[-.02em] md:text-[52px]">
            {t.cats.title}
          </h2>
          <ul className="mt-10 grid list-none grid-cols-2 gap-3 p-0 md:gap-5 lg:grid-cols-3">
            {CATEGORIES.map((cat) => {
              const s = summary(cat);
              return (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onPick(cat)}
                    className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border-0 bg-sd-ink p-0 text-left text-white md:rounded-3xl"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
                    <img
                      src={`/demos/straitdrive/photos/cat-${cat}-480.webp`}
                      srcSet={`/demos/straitdrive/photos/cat-${cat}-480.webp 480w, /demos/straitdrive/photos/cat-${cat}-800.webp 800w`}
                      sizes="(min-width: 1024px) 33vw, 50vw"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,12,20,.05)_0%,rgba(15,12,20,.55)_45%,rgba(15,12,20,.9)_100%)] md:bg-[linear-gradient(180deg,rgba(15,12,20,0)_40%,rgba(15,12,20,.85)_100%)]" />
                    <span className="absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-x-3 gap-y-1 md:inset-x-5 md:bottom-5">
                      <span>
                        <span className="block font-sd-display text-xl leading-tight font-bold md:text-[28px]">{t.category[cat]}</span>
                        <span className="block text-[13px] text-white/85 md:text-sm">{t.cats.count(s.count)}</span>
                      </span>
                      <span className="text-sm md:text-base">
                        {t.cats.from} <b className="font-sd-display text-base md:text-xl">{money(s.from)}</b>
                        <span className="text-white/85"> {t.perDay}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
