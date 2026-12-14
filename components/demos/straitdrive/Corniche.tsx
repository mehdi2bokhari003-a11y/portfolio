"use client";
/**
 * StraitDrive hero, "the corniche" (validated mock-up: Combo.dc.html).
 *
 * - The sky follows the pick-up time chosen in the form (4 moods, themes.ts).
 * - The road is the menu: every car of fleet.ts drives along the corniche (CSS transform loop,
 *   two lanes, two directions), with a "Model · price/day" flag. Each car is a real button.
 * - Click / Enter on a car: the traffic freezes, the others fade, the chosen car pulls up in the
 *   middle with its card (category, specs, price, "View in 3D", "Book", "Let it go").
 *   Escape or "Let it go" sends it back and gives the focus back to its button.
 * - Hovering or focusing the road pauses it; a pause button stops it for good (WCAG 2.2.2).
 * - Reduced motion: the cars are parked along the kerb (scroll sideways), nothing moves.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { bodyOf, type Car, FLEET, MIN_PRICE, shortName } from "@/lib/demos/straitdrive/fleet";
import { formatDH, LOCATIONS, type Location } from "@/lib/demos/straitdrive/pricing";
import { PORTFOLIO_URL } from "@/lib/demos/straitdrive/site";
import { HOUR_PRESETS } from "@/lib/demos/straitdrive/themes";
import { CarSide } from "./CarSide";
import { CornicheRoad, CornicheSky } from "./CornicheSky";
import { useI18n } from "./I18n";
import { useClient } from "./useClient";

export type Search = { pickup: Location; start: string; end: string; time: string };

type Props = {
  search: Search;
  onSearch: (s: Search) => void;
  onSubmit: () => void;
  selected: string | null;
  onSelect: (slug: string | null) => void;
  onBook: (car: Car) => void;
  on3d: (car: Car) => void;
  attract: boolean;
};

/* Traffic layout: near lane drives right, far lane drives left (smaller, behind) */
/** Cars on the road: not the ones in the workshop. */
const ON_ROAD = FLEET.filter((c) => c.status !== "maintenance");
const LANES = [ON_ROAD.filter((_, i) => i % 2 === 0), ON_ROAD.filter((_, i) => i % 2 === 1)];

function useViewportWidth() {
  const [w, setW] = useState(1440);
  useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return w;
}

export function Corniche({ search, onSearch, onSubmit, selected, onSelect, onBook, on3d, attract }: Props) {
  const { t, toggle } = useI18n();
  const width = useViewportWidth();
  const [paused, setPaused] = useState(false);
  const carButtons = useRef(new Map<string, HTMLButtonElement>());
  const cardTitle = useRef<HTMLParagraphElement>(null);
  const lastSelected = useRef<string | null>(null);
  const money = (v: number) => formatDH(v, t.locale);

  // Client-only values (the page is prerendered: no date / device at build time)
  const minDay = useClient<string | undefined>(today, undefined);
  const touch = useClient(() => window.matchMedia("(hover: none)").matches, false);

  const phone = width < 768;
  const carW = phone ? 168 : 250;
  const lanes = useMemo(
    () =>
      LANES.map((cars, li) => {
        const w = li === 0 ? carW : Math.round(carW * 0.82);
        const gap = phone ? 150 : 260;
        const loop = Math.max(width + w, cars.length * (w + gap));
        const speed = phone ? 70 : 115; // px / s
        const dur = loop / speed;
        return { cars, w, loop, dur, step: w + gap };
      }),
    [carW, phone, width],
  );

  const sel = selected ? FLEET.find((c) => c.slug === selected) ?? null : null;

  // Card opened: focus its title (keyboard users land in it); closed: back to the car's button
  useEffect(() => {
    if (sel) {
      lastSelected.current = sel.slug;
      if (!attract) {
        cardTitle.current?.focus({ preventScroll: true });
        // On phones the card opens below the road: bring it into view
        if (window.innerWidth < 768) cardTitle.current?.closest(".sd-stop-in")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    } else if (lastSelected.current) {
      if (!attract) carButtons.current.get(lastSelected.current)?.focus({ preventScroll: true });
      lastSelected.current = null;
    }
  }, [sel, attract]);

  useEffect(() => {
    if (!sel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onSelect(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sel, onSelect]);

  const field = "min-h-12 w-full rounded-[10px] border border-sd-line bg-white px-3 text-[15px] font-medium text-sd-ink";
  const label = "flex flex-col gap-1.5 text-[13px] font-semibold text-sd-mute";

  return (
    <section id="top" aria-label={t.hero.label} className="relative isolate overflow-hidden md:h-svh md:min-h-[780px]">
      <CornicheSky className="absolute inset-x-0 top-0 bottom-[150px] -z-10 md:bottom-[200px]" />

      {/* Concept banner (hidden in the portfolio preview) */}
      <div className="sd-banner relative flex min-h-9 items-center justify-between gap-3 bg-sd-ink px-4 text-xs text-sd-soft md:px-14">
        <p className="m-0 py-1.5">{t.banner.text}</p>
        <a href={PORTFOLIO_URL} className="inline-flex min-h-11 shrink-0 items-center font-semibold text-white">
          {t.banner.back}
        </a>
      </div>

      <header className="sd-hero-text relative flex items-center justify-between gap-2 px-4 pt-3 md:px-14 md:pt-5">
        <a href="#top" className="inline-flex min-h-11 items-center gap-2.5 font-sd-display text-[22px] font-bold">
          <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-lg bg-white text-[15px] text-sd-accent-ink shadow-[0_2px_8px_rgba(0,0,0,.12)]">
            S
          </span>
          StraitDrive
          <span className="sr-only">{t.nav.home.slice("StraitDrive".length)}</span>
        </a>
        <nav aria-label={t.nav.label} className="flex items-center gap-1 text-sm font-medium">
          <a href="#flotte" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.cars}
          </a>
          <a href="#roadtrip" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.trips}
          </a>
          <a href="#conditions" className="hidden min-h-11 items-center px-3.5 md:inline-flex">
            {t.nav.conditions}
          </a>
          <button type="button" onClick={toggle} className="ml-1 min-h-11 min-w-11 rounded-full border border-current/40 px-3 font-semibold">
            {t.nav.switchTo}
            <span className="sr-only" lang={t.nav.switchTo.toLowerCase()}>
              , {t.nav.switchLabel}
            </span>
          </button>
        </nav>
      </header>

      <div className="relative flex flex-col gap-6 px-4 pt-6 pb-8 md:flex-row md:items-start md:justify-between md:gap-10 md:px-14 md:pt-6 md:pb-0">
        <div className="sd-hero-text sd-hero-copy max-w-[560px]">
          <p className="m-0 mb-3.5 text-[13px] font-semibold tracking-[.14em] uppercase opacity-90">{t.hero.kicker}</p>
          <h1 className="m-0 font-sd-display text-[44px] leading-[.98] font-bold tracking-[-.02em] md:text-[clamp(56px,5vw,72px)]">
            {t.hero.title[0]}
            <br />
            {t.hero.title[1]}
          </h1>
          <p className="mt-4 mb-0 max-w-[470px] text-base leading-normal md:mt-[18px] md:text-lg">{(touch ? t.hero.introTouch : t.hero.intro)(money(MIN_PRICE))}</p>
        </div>

        <form
          aria-label={t.hero.form}
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
          className="relative z-20 flex w-full shrink-0 flex-col gap-3 rounded-[20px] bg-white/90 p-[18px] text-sd-ink shadow-[0_20px_50px_rgba(0,0,0,.18)] md:w-[390px] md:p-[22px]"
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

      {/* The road: in the flow on phones, at the bottom of the screen from tablet up */}
      <div className={`sd-traffic relative h-[150px] md:absolute md:inset-x-0 md:bottom-0 md:h-[200px]`} data-paused={paused || sel ? "" : undefined}>
        <CornicheRoad className="absolute inset-0 size-full" />
        <a href="#flotte" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-30 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2 focus:text-sd-ink">
          {t.hero.skip}
        </a>
        <div role="group" aria-label={t.hero.road} className="sd-lanes absolute inset-x-0 -top-10 bottom-0 overflow-hidden">
          {lanes.map((lane, li) =>
            lane.cars.map((car, i) => {
              const isSel = sel?.slug === car.slug;
              const h = (lane.w * 160) / 360;
              return (
                <button
                  key={car.slug}
                  ref={(el) => {
                    if (el) carButtons.current.set(car.slug, el);
                    else carButtons.current.delete(car.slug);
                  }}
                  type="button"
                  onClick={() => onSelect(car.slug)}
                  data-back={li === 1 ? "" : undefined}
                  tabIndex={attract ? -1 : undefined}
                  className="sd-car absolute left-0 flex cursor-pointer flex-col items-center border-0 bg-transparent p-0"
                  style={
                    {
                      bottom: li === 0 ? (phone ? 4 : 10) : phone ? 44 : 62,
                      zIndex: li === 0 ? 3 : 2,
                      width: lane.w,
                      opacity: sel ? (isSel ? 0 : 0.25) : 1,
                      "--sd-car-w": `${lane.w}px`,
                      "--sd-loop": `${lane.loop}px`,
                      "--sd-dur": `${lane.dur}s`,
                      "--sd-delay": `${(-i * lane.dur) / lane.cars.length}s`,
                      "--sd-park-x": `${16 + i * lane.step}px`,
                    } as React.CSSProperties
                  }
                >
                  <span className="mb-1 rounded-full bg-white px-3 py-1.5 text-[13px] leading-none font-semibold whitespace-nowrap text-sd-ink shadow-[0_6px_14px_rgba(0,0,0,.18)] max-md:px-2.5 max-md:text-xs">
                    {t.hero.flag(shortName(car), money(car.price))}
                    <span className="sr-only">, {t.hero.carLabel(car.model)}</span>
                  </span>
                  <span className={`relative block w-full ${li === 1 ? "-scale-x-100" : ""}`} style={{ height: h }}>
                    <CarSide body={bodyOf(car)} color={car.colors[0]} shadow={0.4} />
                    <span
                      aria-hidden="true"
                      className="sd-beam absolute bg-[linear-gradient(90deg,rgba(255,233,168,.75),rgba(255,233,168,0))] [clip-path:polygon(0_35%,100%_0,100%_100%,0_65%)]"
                      style={{ right: -lane.w * 0.32, top: h * 0.45, width: lane.w * 0.4, height: h * 0.28 }}
                    />
                  </span>
                </button>
              );
            }),
          )}
        </div>
        {!sel && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            className="sd-pause absolute right-3 bottom-3 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-sd-ink shadow md:right-6 md:bottom-5"
          >
            <span aria-hidden="true">{paused ? "▶" : "❚❚"}</span>
            <span className="sr-only">{paused ? t.hero.play : t.hero.pause}</span>
          </button>
        )}
      </div>

      {/* The stopped car and its card */}
      {sel && (
        <div className="sd-stop-in relative z-30 flex flex-col items-center gap-4 px-4 pt-2 pb-8 md:absolute md:inset-x-0 md:bottom-[120px] md:flex-row md:items-end md:justify-center md:gap-7 md:p-0" style={{ background: phone ? "var(--sd-road)" : undefined }}>
          <div className="w-[260px] md:w-[440px]">
            <CarSide body={bodyOf(sel)} color={sel.colors[0]} shadow={0.45} />
          </div>
          <div
            role="region"
            aria-labelledby="sd-card-title"
            className="w-full max-w-[360px] rounded-2xl bg-white px-5 py-[18px] text-sd-ink shadow-[0_20px_40px_rgba(0,0,0,.22)] md:w-[350px]"
          >
            <p className="m-0 text-[13px] text-sd-mute">
              {t.category[sel.category]} · {t.card.specs(t.gearbox[sel.gearbox], t.fuel[sel.fuel], sel.seats)}
            </p>
            <p id="sd-card-title" ref={cardTitle} tabIndex={-1} className="m-0 mt-1 font-sd-display text-[22px] font-bold outline-none">
              {sel.model}
            </p>
            <p className="mt-2 mb-3">
              <span className="font-sd-display text-[28px] font-bold text-sd-accent-ink">{money(sel.price)}</span> {t.perDay}
            </p>
            <div className="flex gap-2">
              {sel.model3d && (
                <button type="button" onClick={() => on3d(sel)} disabled={attract} className="min-h-11 rounded-[10px] border border-sd-accent bg-white px-3 text-sm font-semibold text-sd-accent-ink">
                  {t.card.view3d}
                </button>
              )}
              <button type="button" onClick={() => onBook(sel)} disabled={attract} className="min-h-11 flex-1 rounded-[10px] border-0 bg-sd-ink px-3 text-sm font-semibold text-white">
                {t.card.book}
              </button>
              <button type="button" onClick={() => onSelect(null)} disabled={attract} className="min-h-11 rounded-[10px] border border-sd-line bg-white px-3 text-sm font-medium">
                {t.card.release}
              </button>
            </div>
          </div>
        </div>
      )}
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
