"use client";
/**
 * "All our cars": the same cars as on the road, without animation (keyboard and screen-reader
 * friendly). Category filter; with the hero's dates, each car says whether it is free
 * (same booked days as the booking calendar).
 */
import { useMemo, useState } from "react";
import { bodyOf, type Car, CATEGORIES, type Category, FLEET } from "@/lib/demos/straitdrive/fleet";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { dayStart, isBooked } from "./Calendar";
import { CarSide } from "./CarSide";
import { useI18n } from "./I18n";

type Props = {
  start: Date | null;
  end: Date | null;
  onBook: (car: Car) => void;
  on3d: (car: Car) => void;
  headingRef?: React.Ref<HTMLHeadingElement>;
};

/** Is the car free on every day of [start, end]? */
function freeOn(car: Car, start: Date, end: Date, today: Date) {
  if (car.status === "maintenance") return false;
  for (let d = dayStart(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) if (isBooked(car, d, today)) return false;
  return true;
}

export function FleetList({ start, end, onBook, on3d, headingRef }: Props) {
  const { t } = useI18n();
  const [cat, setCat] = useState<Category | "all">("all");
  const cars = FLEET.filter((c) => cat === "all" || c.category === cat);
  const money = (v: number) => formatDH(v, t.locale);
  const fmt = (d: Date) => d.toLocaleDateString(t.locale, { weekday: "short", day: "numeric", month: "short" });
  const dated = start && end && end >= start;
  const free = useMemo(() => {
    if (!dated) return null;
    const today = new Date();
    return new Map(FLEET.map((c) => [c.slug, freeOn(c, start, end, today)]));
  }, [dated, start, end]);

  return (
    <section id="flotte" aria-labelledby="sd-fleet" className="px-4 py-16 md:px-14 md:py-[88px]">
      <div className="mx-auto max-w-[1328px]">
        <p className="m-0 mb-3 text-[13px] font-semibold tracking-[.14em] text-sd-accent-ink uppercase">{t.fleet.kick}</p>
        <h2 id="sd-fleet" ref={headingRef} tabIndex={-1} className="m-0 font-sd-display text-4xl leading-[1.02] font-bold tracking-[-.02em] outline-none md:text-[52px]">
          {t.fleet.title}
        </h2>
        <p className="mt-4 mb-0 text-[15px] text-sd-mute" aria-live="polite">
          {dated ? t.fleet.forDates(fmt(start), fmt(end)) : t.fleet.pickDates}
        </p>

        <div role="group" aria-label={t.fleet.filter} className="mt-6 flex flex-wrap gap-2">
          {(["all", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${cat === c ? "bg-sd-ink text-white" : "border border-sd-line bg-white text-sd-ink hover:border-sd-ink/40"}`}
            >
              {c === "all" ? t.fleet.all : t.category[c]}
            </button>
          ))}
          <span className="ml-1 self-center text-sm text-sd-mute">{t.fleet.count(cars.length)}</span>
        </div>

        <ul className="mt-6 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => {
            const ok = free?.get(car.slug);
            const status = car.status === "maintenance" ? t.fleet.maintenance : free ? (ok ? t.fleet.available : t.fleet.busy) : null;
            return (
              <li key={car.slug} className="flex flex-col rounded-[20px] bg-white p-5 shadow-[0_10px_30px_rgba(31,26,36,.06)]">
                <div className="rounded-2xl bg-sd-sand px-6 pt-6 pb-2">
                  <CarSide body={bodyOf(car)} color={car.colors[0]} shadow={0.25} />
                </div>
                <p className="mt-4 mb-0 text-[13px] text-sd-mute">
                  {t.category[car.category]} · {t.card.specs(t.gearbox[car.gearbox], t.fuel[car.fuel], car.seats)}
                </p>
                <h3 className="m-0 mt-1 font-sd-display text-xl font-bold">{car.model}</h3>
                <p className="mt-1 mb-0">
                  <b className="font-sd-display text-2xl text-sd-accent-ink">{money(car.price)}</b> <span className="text-sd-mute">{t.perDay}</span>
                </p>
                {status && (
                  <p className={`mt-2 mb-0 inline-flex items-center gap-2 text-sm font-semibold ${ok ? "text-[#1d6b45]" : "text-sd-mute"}`}>
                    <i aria-hidden="true" className={`inline-block size-2.5 rounded-full ${ok ? "bg-[#2f9e63]" : "bg-sd-mute/50"}`} />
                    {status}
                  </p>
                )}
                <div className="mt-auto flex gap-2 pt-4">
                  <button type="button" onClick={() => onBook(car)} className="min-h-11 flex-1 rounded-[10px] bg-sd-ink text-sm font-semibold text-white">
                    {t.fleet.book}
                    <span className="sr-only"> {car.model}</span>
                  </button>
                  {car.model3d && (
                    <button type="button" onClick={() => on3d(car)} className="min-h-11 rounded-[10px] border border-sd-accent bg-white px-4 text-sm font-semibold text-sd-accent-ink">
                      {t.card.view3d}
                      <span className="sr-only"> — {car.model}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
