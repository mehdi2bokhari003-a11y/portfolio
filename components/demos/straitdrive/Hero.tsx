"use client";
/**
 * StraitDrive hero: a full-screen photo of a coastal road that follows the pick-up time chosen in
 * the form (morning, afternoon, sunset, night: the 4 moods of themes.ts), with the search form.
 *
 * The 4 photos are stacked; the visible one is picked by CSS from `data-sd-sky` on <html>
 * (set before the first paint by SKY_SCRIPT, then by the form), so there is no flash and the
 * change is a cross-fade. A dark veil keeps the white text readable on every photo.
 */
import { MIN_PRICE } from "@/lib/demos/straitdrive/fleet";
import { formatDH, LOCATIONS, type Location } from "@/lib/demos/straitdrive/pricing";
import { PORTFOLIO_URL } from "@/lib/demos/straitdrive/site";
import { HOUR_PRESETS, SKIES } from "@/lib/demos/straitdrive/themes";
import { useI18n } from "./I18n";
import { useClient } from "./useClient";

export type Search = { pickup: Location; start: string; end: string; time: string };

type Props = {
  search: Search;
  onSearch: (s: Search) => void;
  onSubmit: () => void;
  attract: boolean;
};

const photo = (sky: string, w: 1280 | 2400) => `/demos/straitdrive/photos/hero-${sky}-${w}.webp`;

export function Hero({ search, onSearch, onSubmit, attract }: Props) {
  const { t, toggle } = useI18n();
  const money = (v: number) => formatDH(v, t.locale);
  // Client-only (the page is prerendered: no date at build time)
  const minDay = useClient<string | undefined>(today, undefined);

  const field = "min-h-12 w-full rounded-[10px] border border-sd-line bg-white px-3 text-[15px] font-medium text-sd-ink";
  const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-sd-mute";

  return (
    <section id="top" aria-label={t.hero.label} className="relative isolate overflow-hidden bg-sd-ink text-white md:min-h-[max(680px,92svh)]">
      {/* The photo of the chosen time of day */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {SKIES.map((sky) => (
          // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP, picked by CSS
          <img
            key={sky}
            src={photo(sky, 1280)}
            srcSet={`${photo(sky, 1280)} 1280w, ${photo(sky, 2400)} 2400w`}
            sizes="100vw"
            alt=""
            decoding="async"
            data-sky={sky}
            className="sd-hero-photo absolute inset-0 size-full object-cover"
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(15,12,20,.78)_0%,rgba(15,12,20,.45)_45%,rgba(15,12,20,.1)_75%),linear-gradient(180deg,rgba(15,12,20,.55)_0%,rgba(15,12,20,0)_25%,rgba(15,12,20,0)_70%,rgba(15,12,20,.5)_100%)]" />
      </div>

      {/* Concept banner (hidden in the portfolio preview) */}
      <div className="sd-banner relative flex min-h-9 items-center justify-between gap-3 bg-sd-ink px-4 text-xs text-sd-soft md:px-14">
        <p className="m-0 py-1.5">{t.banner.text}</p>
        <a href={PORTFOLIO_URL} className="inline-flex min-h-11 shrink-0 items-center font-semibold text-white">
          {t.banner.back}
        </a>
      </div>

      <header className="relative flex items-center justify-between gap-2 px-4 pt-3 md:px-14 md:pt-5">
        <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 font-sd-display text-[22px] font-bold">
          <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-lg bg-white text-[15px] text-sd-accent-ink shadow-[0_2px_8px_rgba(0,0,0,.12)]">
            S
          </span>
          StraitDrive
          <span className="sr-only">{t.nav.home.slice("StraitDrive".length)}</span>
        </a>
        <nav aria-label={t.nav.label} className="flex items-center gap-1 text-sm font-medium">
          <a href="#categories" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.categories}
          </a>
          <a href="#flotte" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.cars}
          </a>
          <a href="#conditions" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.conditions}
          </a>
          <button type="button" onClick={toggle} className="ml-1 min-h-11 min-w-11 rounded-full border border-white/50 px-3 font-semibold">
            {t.nav.switchTo}
            <span className="sr-only" lang={t.nav.switchTo.toLowerCase()}>
              , {t.nav.switchLabel}
            </span>
          </button>
        </nav>
      </header>

      <div className="relative flex flex-col gap-8 px-4 pt-10 pb-10 md:flex-row md:items-center md:justify-between md:gap-10 md:px-14 md:pt-[8vh] md:pb-16">
        <div className="max-w-[580px] [text-shadow:0_1px_12px_rgba(0,0,0,.35)]">
          <p className="m-0 mb-3.5 text-[13px] font-semibold tracking-[.14em] uppercase opacity-90">{t.hero.kicker}</p>
          <h1 className="m-0 font-sd-display text-[44px] leading-[.98] font-bold tracking-[-.02em] md:text-[clamp(56px,5.2vw,80px)]">
            {t.hero.title[0]}
            <br />
            {t.hero.title[1]}
          </h1>
          <p className="mt-4 mb-0 max-w-[470px] text-base leading-normal text-white/90 md:mt-5 md:text-lg">{t.hero.intro(money(MIN_PRICE))}</p>
          <ul className="mt-6 mb-0 flex list-none flex-wrap gap-2 p-0 text-[13px] font-semibold [text-shadow:none]">
            {t.hero.chips.map((c) => (
              <li key={c} className="rounded-full border border-white/30 bg-white/12 px-3 py-1.5 backdrop-blur-sm">
                {c}
              </li>
            ))}
          </ul>
        </div>

        <form
          aria-label={t.hero.form}
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="relative z-20 flex w-full shrink-0 flex-col gap-3 rounded-[20px] bg-white/95 p-[18px] text-sd-ink shadow-[0_24px_60px_rgba(0,0,0,.35)] backdrop-blur md:w-[400px] md:p-[22px]"
        >
          <fieldset disabled={attract} className="m-0 flex min-w-0 flex-col gap-3 border-0 p-0">
            <label className={label}>
              {t.hero.pickup}
              <select className={field} value={search.pickup} onChange={(e) => onSearch({ ...search, pickup: e.target.value as Location })}>
                {LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {t.location[l]}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className={label}>
                {t.hero.start}
                <DateField value={search.start} min={minDay} locale={t.locale} className={field} onChange={(v) => onSearch({ ...search, start: v, end: search.end && search.end <= v ? addDays(v, 3) : search.end })} />
              </label>
              <label className={label}>
                {t.hero.end}
                <DateField value={search.end} min={search.start || minDay} locale={t.locale} className={field} onChange={(v) => onSearch({ ...search, end: v })} />
              </label>
            </div>
            <div>
              <p id="sd-hour" className="m-0 mb-1.5 text-[13px] font-semibold text-sd-mute">
                {t.hero.hour} <span className="font-normal">{t.hero.hourHint}</span>
              </p>
              <div role="radiogroup" aria-labelledby="sd-hour" className="grid grid-cols-4 gap-1.5">
                {HOUR_PRESETS.map((h, i) => {
                  const on = search.time === h.time;
                  return (
                    <button
                      key={h.time}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`${t.hero.hourLabel(h.time)}, ${t.hero.sky[h.sky]}`}
                      tabIndex={on || (!HOUR_PRESETS.some((p) => p.time === search.time) && i === 0) ? 0 : -1}
                      onClick={() => onSearch({ ...search, time: h.time })}
                      onKeyDown={(e) => {
                        const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                        if (!d) return;
                        e.preventDefault();
                        const next = HOUR_PRESETS[(i + d + HOUR_PRESETS.length) % HOUR_PRESETS.length];
                        onSearch({ ...search, time: next.time });
                        (e.currentTarget.parentElement?.children[(i + d + HOUR_PRESETS.length) % HOUR_PRESETS.length] as HTMLElement | undefined)?.focus();
                      }}
                      className={`min-h-11 rounded-[10px] text-sm font-semibold ${on ? "border-0 bg-sd-ink text-white" : "border border-sd-line bg-white text-sd-ink"}`}
                    >
                      {t.hero.hourLabel(h.time)}
                    </button>
                  );
                })}
              </div>
            </div>
            <button type="submit" className="min-h-[54px] rounded-xl border-0 bg-sd-ink text-base font-semibold text-white hover:bg-[#3a3142]">
              {t.hero.submit}
            </button>
          </fieldset>
        </form>
      </div>
    </section>
  );
}

/**
 * Native date input (its own calendar on every device), shown in the page's language: the
 * browser draws the date in the language of the device (12/17/2026 on an English phone), so the
 * input's own text is hidden and the date is written on top ("mer. 17 déc.").
 */
function DateField({ value, min, locale, className, onChange }: { value: string; min?: string; locale: string; className: string; onChange: (v: string) => void }) {
  const [y, m, d] = value.split("-").map(Number);
  const shown = value ? new Date(y, m - 1, d).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" }) : "";
  return (
    <span className="relative block">
      <input
        type="date"
        className={`${className} text-transparent [&::-webkit-datetime-edit]:opacity-0`}
        value={value}
        min={min}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {}
        }}
        onChange={(e) => e.target.value && onChange(e.target.value)}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 mt-1 flex items-center text-base font-normal text-sd-ink first-letter:uppercase">
        {shown}
      </span>
    </span>
  );
}

/** Today / +n days as yyyy-mm-dd (local time, for <input type="date">). */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => isoDay(new Date());
export function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDay(new Date(y, m - 1, d + n));
}
