"use client";
/**
 * "Where to go with your car?" (mock-up: road trip section of Combo.dc.html).
 *
 * - From tablet up: the map and the stop cards stay pinned while the page scrolls; the scroll
 *   moves the car from stop to stop. Clicking a stop scrolls to it (and moves the car).
 * - On phones: a plain vertical list of the five stops.
 * - Each stop: description, approximate distance and drive, recommended car, price for 3 days
 *   (from fleet.ts) and "Book this road trip", which opens the booking already filled in.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { bodyOf, type Car, MIN_PRICE } from "@/lib/demos/straitdrive/fleet";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { type Stop, STOPS, stopCar, TRIP_DAYS, tripPrice } from "@/lib/demos/straitdrive/roadtrips";
import { CarSide } from "./CarSide";
import { useI18n } from "./I18n";

type Props = {
  onBook: (car: Car, days: number) => void;
  onAll: () => void;
  /** Filled with a "go to stop i" function (attract mode). */
  controlRef?: React.RefObject<((i: number) => void) | null>;
  attract?: boolean;
};

const ROUTE = "M80 200 C220 140 300 150 380 170 S520 230 600 180 S800 120 900 190 S1120 250 1220 170";
const SEA = "M0 0 H1328 V64 C1120 96 960 40 760 74 S380 60 220 96 S60 92 0 104 Z";
const MOUNTAINS = "M1150 240 L1200 210 L1250 245 Z M1190 250 L1240 214 L1290 252 Z";

/** The dark card: recommended car, why, price for 3 days, book button. */
function CarCard({ stop, onBook, onAll, attract }: { stop: Stop; onBook: Props["onBook"]; onAll: () => void; attract?: boolean }) {
  const { t } = useI18n();
  const car = stopCar(stop);
  const start = stop.car === null;
  const money = (v: number) => formatDH(v, t.locale);
  return (
    <div className="flex flex-col rounded-[20px] bg-sd-ink p-6 text-white">
      <p className="m-0 text-[13px] text-sd-soft">{start ? t.trips.yourCar : t.trips.car}</p>
      <p className="m-0 mt-1 font-sd-display text-[22px] font-bold">{start ? t.trips.allCars : car.model}</p>
      <p className="m-0 mt-2 text-sm text-sd-soft">{t.trips.stops[stop.id].why}</p>
      <p className="m-0 mt-3 mb-4 text-[15px]">
        {start ? (
          <>
            <b className="font-sd-display text-xl">{money(MIN_PRICE)}</b> {t.perDay}
          </>
        ) : (
          <>
            {t.trips.days} <b className="font-sd-display text-xl text-[#F2A7C3]">{money(tripPrice(stop))}</b>
          </>
        )}
      </p>
      <button
        type="button"
        disabled={attract}
        onClick={() => (start ? onAll() : onBook(car, TRIP_DAYS))}
        className="mt-auto min-h-11 w-full rounded-[10px] bg-white text-sm font-semibold text-sd-ink"
      >
        {start ? t.trips.allCars : t.trips.book}
        {!start && <span className="sr-only"> : {t.trips.stops[stop.id].name}</span>}
      </button>
    </div>
  );
}

function Figures({ stop }: { stop: Stop }) {
  const { t } = useI18n();
  const big = "m-0 font-sd-display text-[28px] font-bold";
  return (
    <dl className="m-0 grid grid-cols-2 gap-4 rounded-[20px] bg-white p-6 md:grid-cols-1 md:content-center">
      <div>
        <dt className="text-[13px] text-sd-mute">{t.trips.distance}</dt>
        <dd className={big}>{stop.km ? `${t.trips.approx} ${t.trips.km(stop.km)}` : "—"}</dd>
      </div>
      <div>
        <dt className="text-[13px] text-sd-mute">{t.trips.drive}</dt>
        <dd className={big}>{stop.minutes ? `${t.trips.approx} ${t.trips.time(stop.minutes)}` : "—"}</dd>
      </div>
    </dl>
  );
}

export function RoadTrips({ onBook, onAll, controlRef, attract }: Props) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const n = STOPS.length;
  const stop = STOPS[active];

  // Scroll progress through the tall track → active stop (desktop only: the track is hidden on phones)
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      setActive(Math.min(n - 1, Math.floor(p * n)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    let on = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        window.addEventListener("scroll", onScroll, { passive: true });
        measure();
      } else if (!e.isIntersecting && on) {
        on = false;
        window.removeEventListener("scroll", onScroll);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  /** Scroll to the middle of stop i's slice of the track (or just select it if the track is hidden). */
  const go = useCallback(
    (i: number) => {
      setActive(i);
      const el = track.current;
      if (!el || !el.offsetHeight) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: top + ((i + 0.5) / n) * (el.offsetHeight - window.innerHeight), behavior: reduce ? "auto" : "smooth" });
    },
    [n],
  );

  useEffect(() => {
    if (!controlRef) return;
    controlRef.current = go;
    return () => {
      controlRef.current = null;
    };
  }, [controlRef, go]);

  return (
    <section id="roadtrip" aria-labelledby="sd-trips" className="bg-white/40">
      <div className="mx-auto max-w-[1328px] px-4 pt-16 md:px-14 md:pt-[88px]">
        <p className="m-0 mb-3 text-[13px] font-semibold tracking-[.14em] text-sd-accent-ink uppercase">{t.trips.kick}</p>
        <h2 id="sd-trips" className="m-0 font-sd-display text-4xl leading-[1.02] font-bold tracking-[-.02em] md:text-[52px]">
          {t.trips.title}
        </h2>
        <p className="mt-4 mb-0 max-w-[640px] text-[15px] text-sd-mute">
          <span className="hidden md:inline">{t.trips.lead}</span>
          <span className="md:hidden">{t.trips.leadTouch}</span>
        </p>
      </div>

      {/* Tablet / desktop: pinned map, the scroll drives the car */}
      <div ref={track} className="hidden md:block" style={{ height: `${n * 55 + 100}svh` }}>
        <div className="sticky top-0 flex h-svh flex-col justify-center">
          <div className="mx-auto w-full max-w-[1328px] px-14">
            <div className="relative h-[300px] overflow-hidden rounded-3xl bg-sd-sand">
              <svg aria-hidden="true" viewBox="0 0 1328 300" preserveAspectRatio="none" className="absolute inset-0 size-full">
                <path d={SEA} fill="#BFD9E6" />
                <path d={MOUNTAINS} fill="#D8C4AE" />
                <path d={ROUTE} fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                <path d={ROUTE} fill="none" stroke="#C2507A" strokeWidth="3" strokeDasharray="8 10" vectorEffect="non-scaling-stroke" />
              </svg>
              <p className="absolute top-5 left-6 m-0 text-xs font-semibold tracking-[.14em] text-[#2c5568] uppercase">{t.trips.coast}</p>

              <ol className="m-0 list-none p-0">
                {STOPS.map((s, i) => (
                  <li key={s.id} className="absolute" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={i === active ? "step" : undefined}
                      aria-label={t.trips.goTo(t.trips.stops[s.id].name)}
                      tabIndex={attract ? -1 : undefined}
                      className="group absolute top-0 left-0 flex min-h-11 -translate-x-[11px] -translate-y-1/2 items-center gap-2 border-0 bg-transparent p-0"
                    >
                      <span
                        aria-hidden="true"
                        className={`block size-[22px] rounded-full border-[3px] border-white shadow transition-transform ${i === active ? "scale-130 bg-sd-accent" : "bg-sd-ink"}`}
                      />
                      <span
                        aria-hidden="true"
                        className={`absolute top-full mt-1 -translate-x-1/4 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap shadow-sm ${i === active ? "bg-sd-ink text-white" : "bg-white text-sd-ink group-hover:bg-sd-cream"}`}
                      >
                        {t.trips.stops[s.id].name}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>

              <div className="sd-trip-car pointer-events-none absolute w-[96px] -translate-x-1/2 -translate-y-[88%]" style={{ left: `${stop.x}%`, top: `${stop.y}%` }} aria-hidden="true">
                <CarSide body={bodyOf(stopCar(stop))} color={stopCar(stop).colors[0]} shadow={0.3} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-[1.3fr_1fr_1fr] gap-4" aria-live="polite">
              <div className="rounded-[20px] bg-white p-6">
                <p className="m-0 text-[13px] font-semibold tracking-[.12em] text-sd-accent-ink uppercase">{t.trips.step(active + 1, n)}</p>
                <h3 className="m-0 mt-1 font-sd-display text-[34px] leading-tight font-bold">{t.trips.stops[stop.id].name}</h3>
                <p className="mt-2 mb-0 text-[15px] text-sd-mute">{t.trips.stops[stop.id].desc}</p>
              </div>
              <Figures stop={stop} />
              <CarCard stop={stop} onBook={onBook} onAll={onAll} attract={attract} />
            </div>
          </div>
        </div>
      </div>

      {/* Phones: the five stops in a list */}
      <ol className="m-0 flex list-none flex-col gap-6 px-4 pt-8 pb-16 md:hidden">
        {STOPS.map((s, i) => (
          <li key={s.id} className="flex flex-col gap-3">
            <div className="rounded-[20px] bg-white p-5">
              <p className="m-0 text-[13px] font-semibold tracking-[.12em] text-sd-accent-ink uppercase">{t.trips.step(i + 1, n)}</p>
              <h3 className="m-0 mt-1 font-sd-display text-[28px] leading-tight font-bold">{t.trips.stops[s.id].name}</h3>
              <p className="mt-2 mb-0 text-[15px] text-sd-mute">{t.trips.stops[s.id].desc}</p>
            </div>
            {i > 0 && <Figures stop={s} />}
            <CarCard stop={s} onBook={onBook} onAll={onAll} attract={attract} />
          </li>
        ))}
      </ol>
    </section>
  );
}
