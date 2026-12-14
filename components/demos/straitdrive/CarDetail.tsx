"use client";
/**
 * Car detail (booking dialog): side view + colour picker, specifications, and booking with a live price:
 * pick-up / return places (one-way fee), dates (calendar, booked days greyed) and times,
 * options, animated summary (days × price, −10 % from 7 days, options, total in DH),
 * "Book on WhatsApp" with a pre-filled message. Nothing is stored.
 *
 * Prefilled from the hero form / the road trip (`initial`): pick-up place, dates, pick-up time.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/demos/straitdrive/I18n";
import { bodyOf, type Car, STATUS_COLOR } from "@/lib/demos/straitdrive/fleet";
import { formatDH, LOCATIONS, type Location, ONE_WAY_FEE, OPTION_IDS, OPTIONS, type OptionId, quote, rentalDays } from "@/lib/demos/straitdrive/pricing";
import { Calendar, dayStart, isBooked } from "./Calendar";
import { CarSide } from "./CarSide";
import { WhatsAppSend } from "./WhatsAppSend";

export type BookingInit = { pickup?: Location; start?: Date; end?: Date; time?: string };

// Pick-up / return times: 7:00 → 23:00 (late flights at the airport)
const HOURS = Array.from({ length: 17 }, (_, i) => `${String(7 + i).padStart(2, "0")}:00`);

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

type Props = { car: Car; initial?: BookingInit };

export function CarDetail({ car, initial = {} }: Props) {
  const { t } = useI18n();
  const today = useMemo(() => new Date(), []);
  const first = initial.start && initial.start >= dayStart(today) ? initial.start : null;
  const [color, setColor] = useState(0);
  const [spin, setSpin] = useState(0);
  const [pickup, setPickup] = useState<Location>(initial.pickup ?? "airport");
  const [dropoff, setDropoff] = useState<Location>(initial.pickup ?? "airport");
  const [month, setMonth] = useState({ y: (first ?? today).getFullYear(), m: (first ?? today).getMonth() });
  const [start, setStart] = useState<Date | null>(first);
  const [end, setEnd] = useState<Date | null>(first && initial.end && initial.end > first ? initial.end : null);
  const [pickupTime, setPickupTime] = useState(initial.time && HOURS.includes(initial.time) ? initial.time : "10:00");
  const [returnTime, setReturnTime] = useState(initial.time && HOURS.includes(initial.time) ? initial.time : "10:00");
  const [options, setOptions] = useState<Partial<Record<OptionId, boolean>>>({});

  const paint = (i: number) => {
    setColor(i);
    setSpin((s) => s + 1);
  };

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

  const field = "mt-1 min-h-11 w-full rounded-[10px] border border-sd-line bg-white px-3 text-sd-ink";
  const label = "block text-sm font-semibold text-sd-mute";
  const canBook = days > 0 && car.status !== "maintenance";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <div>
        <div className="rounded-3xl bg-sd-sand px-4 pt-8 pb-4 md:px-10">
          <CarSide body={bodyOf(car)} color={car.colors[color]} spin={spin} shadow={0.3} label={`${car.model} — ${t.category[car.category]}`} />
        </div>
        {car.colors.length > 1 ? (
          <fieldset className="mt-5 border-0 p-0">
            <legend className="text-sm font-semibold text-sd-mute">
              {t.detail.color} · <span className="text-sd-ink">{t.detail.colorName(car.colors[color])}</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {car.colors.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => paint(i)}
                  aria-pressed={color === i}
                  aria-label={t.detail.colorName(c)}
                  className={`grid size-11 place-items-center rounded-full border-2 ${color === i ? "border-sd-accent" : "border-transparent"}`}
                >
                  <span className="block size-8 rounded-full border border-sd-ink/20" style={{ background: c }} />
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="mt-5 mb-0 flex items-center gap-3 text-sm font-semibold text-sd-mute">
            <span aria-hidden="true" className="block size-8 rounded-full border border-sd-ink/20" style={{ background: car.colors[0] }} />
            <span>
              <span className="text-sd-ink">{t.detail.colorName(car.colors[0])}</span> · {t.detail.oneColor}
            </span>
          </p>
        )}

        <h3 className="mt-8 font-sd-display text-lg font-bold">{t.detail.specs}</h3>
        <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-sd-line bg-sd-line sm:grid-cols-3">
          {[
            [t.detail.seats, String(car.seats)],
            [t.detail.bags, String(car.bags)],
            [t.detail.gearbox, t.gearbox[car.gearbox]],
            [t.detail.fuel, t.fuel[car.fuel]],
            [t.detail.ac, t.detail.yes],
            [t.detail.minAge, t.detail.years(car.minAge)],
            [t.detail.deposit, money(car.deposit)],
          ].map(([k, v]) => (
            <div key={k} className="bg-white px-4 py-3 last:col-span-full">
              <dt className="text-xs text-sd-mute">{k}</dt>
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

      <form id="sd-booking" className="rounded-3xl bg-white p-4 shadow-[0_10px_30px_rgba(31,26,36,.06)] md:p-7" onSubmit={(e) => e.preventDefault()}>
        <h3 className="font-sd-display text-2xl font-bold">{t.booking.title}</h3>
        <fieldset className="mt-4 grid gap-5 border-0 p-0">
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
            {pickup !== dropoff && <p className="m-0 text-sm text-sd-accent-ink sm:col-span-2">{t.booking.oneWay(money(ONE_WAY_FEE))}</p>}
          </div>

          <div>
            <p className="m-0 text-sm font-semibold text-sd-mute">
              {t.booking.dates} — {!start || end ? t.booking.pickStart : t.booking.pickEnd}
            </p>
            {/* Phones: full width of the form, so every day stays a ≥ 44 px target */}
            <div className="-mx-4 mt-2 border-y border-sd-line px-1 py-2 sm:mx-0 sm:rounded-2xl sm:border sm:p-3">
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
              />
            </div>
            {conflict !== null && <p className="mt-2 mb-0 text-sm font-semibold text-sd-accent-ink">{t.booking.conflict(conflict)}</p>}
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

          <fieldset className="border-0 p-0">
            <legend className="text-sm font-semibold text-sd-mute">{t.booking.options}</legend>
            <div className="mt-2 grid gap-1">
              {OPTION_IDS.map((o) => {
                const def = OPTIONS[o];
                const perDay = "perDay" in def;
                return (
                  <label key={o} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-2 hover:bg-sd-cream">
                    <span className="flex items-center gap-3">
                      <input type="checkbox" className="size-5 accent-sd-accent" checked={!!options[o]} onChange={(e) => setOptions((s) => ({ ...s, [o]: e.target.checked }))} />
                      {t.booking.option[o]}
                    </span>
                    <span className="text-sm text-sd-mute">{t.booking.optionPrice(money(perDay ? def.perDay : def.flat), perDay)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </fieldset>

        <div id="sd-summary" className="mt-6 rounded-2xl bg-sd-ink p-4 text-white">
          <p className="m-0 text-sm text-sd-soft">{t.booking.summary}</p>
          {days === 0 ? (
            <p className="mt-2 mb-0 text-sd-soft">{t.booking.noDates}</p>
          ) : (
            <dl className="mt-2 grid gap-1 text-sm">
              <div className="flex justify-between gap-3">
                <dt>{t.booking.days(q.days, money(car.price))}</dt>
                <dd className="m-0 tabular-nums">
                  <Animated value={q.base} format={money} />
                </dd>
              </div>
              {q.discount > 0 && (
                <div className="flex justify-between gap-3 text-[#F2A7C3]">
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
            <span className="font-sd-display text-3xl font-bold text-[#F2A7C3] tabular-nums">
              <Animated value={q.total} format={money} />
            </span>
          </p>
        </div>

        <WhatsAppSend message={message} label={t.booking.whatsapp} disabled={!canBook} className="mt-5" />
        <p className="mt-3 mb-0 text-xs text-sd-mute">{t.booking.note}</p>
      </form>
    </div>
  );
}
