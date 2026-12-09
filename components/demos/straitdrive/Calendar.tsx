"use client";
/**
 * Month calendar to pick a rental range: past days and days already booked are disabled.
 * First click = start, second click = end (a click before the start starts again).
 */
import { bookedDays, type Car } from "@/lib/demos/straitdrive/fleet";

export const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Is this calendar day already booked for the car? */
export function isBooked(car: Car, date: Date, today: Date) {
  const y = date.getFullYear();
  const m = date.getMonth();
  const dim = new Date(y, m + 1, 0).getDate();
  const current = y === today.getFullYear() && m === today.getMonth();
  return bookedDays(car, dim, current ? today.getDate() : undefined, y * 12 + m).has(date.getDate());
}

type Props = {
  car: Car;
  month: { y: number; m: number };
  onMonth: (d: -1 | 1) => void;
  start: Date | null;
  end: Date | null;
  onPick: (d: Date) => void;
  today: Date;
  locale: string;
  labels: { prev: string; next: string; booked: string };
  disabled?: boolean;
};

export function Calendar({ car, month, onMonth, start, end, onPick, today, locale, labels, disabled }: Props) {
  const first = new Date(month.y, month.m, 1);
  const dim = new Date(month.y, month.m + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday first
  const title = first.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: "narrow" }));
  const minMonth = month.y === today.getFullYear() && month.m === today.getMonth();
  const t0 = dayStart(today).getTime();

  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => onMonth(-1)} disabled={disabled || minMonth} aria-label={labels.prev} className="grid size-11 place-items-center rounded-full text-lg hover:bg-sd-cream disabled:opacity-30">
          ←
        </button>
        <p className="m-0 font-sd-display font-bold capitalize" aria-live="polite">
          {title}
        </p>
        <button type="button" onClick={() => onMonth(1)} disabled={disabled} aria-label={labels.next} className="grid size-11 place-items-center rounded-full text-lg hover:bg-sd-cream disabled:opacity-30">
          →
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 text-center text-xs text-sd-mute sm:gap-1" aria-hidden="true">
        {weekdays.map((w, i) => (
          <span key={i}>{w}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-y-1 sm:gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: dim }, (_, i) => {
          const date = new Date(month.y, month.m, i + 1);
          const past = date.getTime() < t0;
          const booked = !past && isBooked(car, date, today);
          const inRange = start && end && date >= dayStart(start) && date <= dayStart(end);
          const edge = (start && sameDay(date, start)) || (end && sameDay(date, end));
          return (
            <button
              key={i}
              type="button"
              disabled={disabled || past || booked}
              onClick={() => onPick(date)}
              aria-pressed={!!edge}
              aria-label={`${date.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}${booked ? ` — ${labels.booked}` : ""}`}
              className={`grid h-11 place-items-center rounded-lg text-sm tabular-nums transition-colors ${
                edge ? "bg-sd-accent font-bold text-white" : inRange ? "bg-sd-accent/15 text-sd-ink" : booked ? "text-sd-mute/60 line-through" : past ? "text-sd-mute/50" : "text-sd-ink hover:bg-sd-cream"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
