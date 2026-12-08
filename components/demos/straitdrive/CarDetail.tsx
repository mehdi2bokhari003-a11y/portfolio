"use client";
/**
 * Car detail: indicative photo of the model (when there is one; otherwise the big side view),
 * colour picker repainting the side view, specifications, and booking with a live price:
 * pick-up / return places (one-way fee), dates (calendar, booked days greyed) and times,
 * options, animated summary (days × price, −10 % from 7 days, options, total in DH),
 * "Book on WhatsApp" with a pre-filled message. Nothing is stored.
 *
 * The attract mode drives it through the same functions (ref: setColor, setRange).
 */
import Image from "next/image";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/demos/straitdrive/I18n";
import { type Car, STATUS_COLOR } from "@/lib/demos/straitdrive/fleet";
import { formatDH, LOCATIONS, type Location, ONE_WAY_FEE, OPTION_IDS, OPTIONS, type OptionId, quote, rentalDays } from "@/lib/demos/straitdrive/pricing";
import { whatsappUrl } from "@/lib/demos/straitdrive/site";
import { Calendar, dayStart, isBooked } from "./Calendar";
import { CarProfile } from "./CarProfile";

export type CarDetailHandle = { setColor: (i: number) => void; setRange: (fromToday: number, length: number) => void };

const HOURS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);

/** Number that counts to its new value (instant with reduced motion). */
function Animated({ value, format }: { value: number; format: (v: number) => string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (now: number) => {
      const k = reduce ? 1 : Math.min(1, (now - start) / 550);
      const v = Math.round(a + (value - a) * (1 - (1 - k) ** 3));
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value]);
  return <>{format(shown)}</>;
}

type Props = { car: Car; attract: boolean };

export const CarDetail = forwardRef<CarDetailHandle, Props>(function CarDetail({ car, attract }, ref) {
  const { t } = useI18n();
  const today = useMemo(() => new Date(), []);
  const [color, setColor] = useState(0);
  const [spin, setSpin] = useState(0);
  const [pickup, setPickup] = useState<Location>("airport");
  const [dropoff, setDropoff] = useState<Location>("airport");
  const [month, setMonth] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [options, setOptions] = useState<Partial<Record<OptionId, boolean>>>({});

  const paint = (i: number) => {
    setColor(i);
    setSpin((s) => s + 1);
  };

  useImperativeHandle(ref, () => ({
    setColor: paint,
    setRange: (fromToday, length) => {
      const s = new Date(today.getFullYear(), today.getMonth(), today.getDate() + fromToday);
      setStart(s);
      setEnd(new Date(s.getFullYear(), s.getMonth(), s.getDate() + length));
      setMonth({ y: s.getFullYear(), m: s.getMonth() });
    },
  }));

  const pick = (d: Date) => {
    if (!start || end || d < start) {
      setStart(d);
      setEnd(null);
    } else setEnd(d);
  };

  // Booked day inside the chosen range?
  let conflict: number | null = null;
  if (start && end) {
    for (let d = dayStart(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
      if (isBooked(car, d, today)) {
        conflict = d.getDate();
        break;
      }
  }
  // (same rule as isRangeAvailable in lib/demos/straitdrive/availability.ts, applied across months)

  const at = (d: Date, time: string) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), +time.slice(0, 2));
  const days = start && end && conflict === null ? rentalDays(at(start, pickupTime), at(end, returnTime)) : 0;
  const q = quote({ car, days, pickup, dropoff, options });
  const money = (v: number) => formatDH(v, t.locale);
  const fmtDate = (d: Date) => d.toLocaleDateString(t.locale, { weekday: "short", day: "numeric", month: "short" });

  const message = t.booking.message({
    model: car.model,
    from: start ? `${fmtDate(start)} ${pickupTime}` : "—",
    to: end ? `${fmtDate(end)} ${returnTime}` : "—",
    pickup: t.location[pickup],
    dropoff: t.location[dropoff],
    options: OPTION_IDS.filter((o) => options[o]).map((o) => t.booking.option[o]).join(", ") || t.booking.none,
    total: money(q.total),
  });

  const field = "mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-sd-night px-3 text-white";
  const label = "block text-sm text-white/75";
  const canBook = days > 0 && car.status !== "maintenance";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <div>
        {car.photo ? (
          <figure className="m-0">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-sd-panel">
              <Image
                src={`/demos/straitdrive/photos/${car.slug}.webp`}
                alt={`${car.model} — ${t.category[car.category]}`}
                fill
                sizes="(min-width: 1152px) 560px, (min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 text-xs text-white/65">{t.detail.photoNote}</figcaption>
          </figure>
        ) : (
          <div className="rounded-3xl bg-[radial-gradient(80%_70%_at_50%_70%,#1a3a44_0%,#0b2630_60%,#071a21_100%)] px-4 pt-6 pb-4 md:px-8">
            <CarProfile category={car.category} color={car.colors[color]} spin={spin} label={`${car.model} — ${t.category[car.category]}`} />
          </div>
        )}
        <fieldset className="mt-5" disabled={attract}>
          <legend className="text-sm text-white/75">{t.detail.color}</legend>
          {/* With a photo, the chosen colour is shown on the small side view next to the swatches */}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {car.photo && (
              <div className="mr-1 w-28 shrink-0 sm:mr-2 sm:w-44" aria-hidden="true">
                <CarProfile category={car.category} color={car.colors[color]} spin={spin} label="" />
              </div>
            )}
            {car.colors.map((c, i) => (
              <button
                key={c}
                type="button"
                onClick={() => paint(i)}
                aria-pressed={color === i}
                aria-label={t.detail.colorName(i)}
                className={`grid size-11 place-items-center rounded-full border-2 ${color === i ? "border-sd-go" : "border-transparent"}`}
              >
                <span className="block size-8 rounded-full border border-white/25" style={{ background: c }} />
              </button>
            ))}
          </div>
        </fieldset>

        <h3 className="mt-8 font-sd-display text-lg font-bold">{t.detail.specs}</h3>
        <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-3">
          {[
            [t.detail.seats, String(car.seats)],
            [t.detail.bags, String(car.bags)],
            [t.detail.gearbox, t.gearbox[car.gearbox]],
            [t.detail.fuel, t.fuel[car.fuel]],
            [t.detail.ac, t.detail.yes],
            [t.detail.minAge, t.detail.years(car.minAge)],
            [t.detail.engine, car.engine],
            [t.detail.consumption, t.detail.perHundred(car.consumption.toLocaleString(t.locale))],
            [t.detail.trunk, t.detail.liters(car.trunk)],
            [t.detail.deposit, money(car.deposit)],
          ].map(([k, v]) => (
            <div key={k} className="bg-sd-panel px-4 py-3 last:col-span-full">
              <dt className="text-xs text-white/65">{k}</dt>
              <dd className="m-0 font-sd-display font-bold">{v}</dd>
            </div>
          ))}
        </dl>
        {car.status !== "available" && (
          <p className="mt-4 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: STATUS_COLOR[car.status] }}>
            {car.status === "maintenance" ? t.detail.maintenance : t.detail.rented}
          </p>
        )}
      </div>

      <form id="sd-booking" className="rounded-3xl bg-sd-panel p-4 md:p-7" onSubmit={(e) => e.preventDefault()}>
        <h3 className="font-sd-display text-2xl font-bold">{t.booking.title}</h3>
        {/* Attract mode: the form only shows what the tour does, it can't be used */}
        <fieldset disabled={attract} className="mt-4 grid gap-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className={label}>
              {t.booking.pickup}
              <select className={field} value={pickup} onChange={(e) => setPickup(e.target.value as Location)}>
                {LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {t.location[l]}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              {t.booking.dropoff}
              <select className={field} value={dropoff} onChange={(e) => setDropoff(e.target.value as Location)}>
                {LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {t.location[l]}
                  </option>
                ))}
              </select>
            </label>
            {pickup !== dropoff && <p className="text-sm text-sd-amber sm:col-span-2">{t.booking.oneWay(money(ONE_WAY_FEE))}</p>}
          </div>

          <div>
            <p className="text-sm text-white/75">
              {t.booking.dates} — {!start || end ? t.booking.pickStart : t.booking.pickEnd}
            </p>
            {/* Phones: full width of the form, so every day stays a ≥ 44 px target */}
            <div className="-mx-4 mt-2 border-y border-white/10 px-1 py-2 sm:mx-0 sm:rounded-2xl sm:border sm:p-3">
              <Calendar
                car={car}
                month={month}
                onMonth={(d) => setMonth(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }))}
                start={start}
                end={end}
                onPick={pick}
                today={today}
                locale={t.locale}
                labels={{ prev: t.booking.prevMonth, next: t.booking.nextMonth, booked: t.booking.booked }}
                disabled={attract}
              />
            </div>
            {conflict !== null && <p className="mt-2 text-sm text-sd-amber">{t.booking.conflict(conflict)}</p>}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className={label}>
                {t.booking.pickupTime}
                <select className={field} value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>
                  {HOURS.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
              <label className={label}>
                {t.booking.returnTime}
                <select className={field} value={returnTime} onChange={(e) => setReturnTime(e.target.value)}>
                  {HOURS.map((h) => (
                    <option key={h}>{h}</option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm text-white/75">{t.booking.options}</legend>
            <div className="mt-2 grid gap-1">
              {OPTION_IDS.map((o) => {
                const def = OPTIONS[o];
                const perDay = "perDay" in def;
                return (
                  <label key={o} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 hover:bg-white/5">
                    <span className="flex items-center gap-3">
                      <input type="checkbox" className="size-5 accent-sd-go" checked={!!options[o]} onChange={(e) => setOptions((s) => ({ ...s, [o]: e.target.checked }))} />
                      {t.booking.option[o]}
                    </span>
                    <span className="text-sm text-white/65">{t.booking.optionPrice(money(perDay ? def.perDay : def.flat), perDay)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </fieldset>

        <div id="sd-summary" className="mt-6 rounded-2xl bg-sd-night p-4">
          <p className="text-sm text-white/75">{t.booking.summary}</p>
          {days === 0 ? (
            <p className="mt-2 text-white/75">{t.booking.noDates}</p>
          ) : (
            <dl className="mt-2 grid gap-1 text-sm">
              <div className="flex justify-between gap-3">
                <dt>{t.booking.days(q.days, money(car.price))}</dt>
                <dd className="m-0 tabular-nums">
                  <Animated value={q.base} format={money} />
                </dd>
              </div>
              {q.discount > 0 && (
                <div className="flex justify-between gap-3 text-sd-go">
                  <dt>{t.booking.discount}</dt>
                  <dd className="m-0 tabular-nums">
                    −<Animated value={q.discount} format={money} />
                  </dd>
                </div>
              )}
              {q.options.map((o) => (
                <div key={o.id} className="flex justify-between gap-3">
                  <dt>{t.booking.option[o.id]}</dt>
                  <dd className="m-0 tabular-nums">{money(o.amount)}</dd>
                </div>
              ))}
              {q.oneWayFee > 0 && (
                <div className="flex justify-between gap-3">
                  <dt>{t.booking.oneWayFee}</dt>
                  <dd className="m-0 tabular-nums">{money(q.oneWayFee)}</dd>
                </div>
              )}
            </dl>
          )}
          <p className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3" aria-live="polite">
            <span className="font-sd-display text-lg font-bold">{t.booking.total}</span>
            <span className="font-sd-display text-3xl font-bold text-sd-go tabular-nums">
              <Animated value={q.total} format={money} />
            </span>
          </p>
        </div>

        <a
          href={canBook ? whatsappUrl(message) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!canBook}
          tabIndex={attract ? -1 : undefined}
          className={`sd-whatsapp mt-5 flex min-h-12 items-center justify-center rounded-full font-bold transition-opacity ${canBook ? "bg-sd-go text-sd-ink hover:opacity-90" : "pointer-events-none bg-white/10 text-white/60"}`}
        >
          {t.booking.whatsapp} ↗︎
        </a>
        <p className="mt-3 text-xs text-white/65">{t.booking.note}</p>
      </form>
    </div>
  );
});
