"use client";
/**
 * StraitDrive — fictitious car rental agency in Tangier (portfolio live demo).
 *
 * The corniche hero (the sky follows the pick-up time, the passing cars are the menu), all the
 * cars in a list, road trips from Tangier, then how it works, conditions, contact.
 * Booking (calendar, live price, WhatsApp message) opens in a sheet, filled in from the hero
 * form or the road trip. 3D models load only when their sheet opens.
 *
 * ?voiture=<slug> opens the booking of that car. ?attract=1 (portfolio card preview) plays a
 * ~14 s scene in a loop: night → sunset, a car stops, the road trip moves two stops; nothing
 * can be submitted, the URL never changes, and it pauses while the tab is hidden.
 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { type Car, carBySlug } from "@/lib/demos/straitdrive/fleet";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { whatsappUrl } from "@/lib/demos/straitdrive/site";
import { HOUR_PRESETS, type Sky, skyForHour, tangierHour } from "@/lib/demos/straitdrive/themes";
import type { BookingInit } from "./CarDetail";
import { CarSideDefs } from "./CarSide";
import { addDays, Corniche, isoDay, type Search } from "./Corniche";
import { Dialog } from "./Dialog";
import { FleetList } from "./FleetList";
import { I18nProvider, useI18n } from "./I18n";
import { Model3DSheet } from "./Model3DSheet";
import { RoadTrips } from "./RoadTrips";
import { useClient } from "./useClient";

// The booking (calendar, live price) loads when its sheet first opens, not with the page
const CarDetail = dynamic(() => import("./CarDetail").then((m) => m.CarDetail), {
  ssr: false,
  loading: () => <div className="h-[640px] animate-pulse rounded-3xl bg-sd-sand/60" />,
});

const section = "px-4 py-16 md:px-14 md:py-[88px]";
const wrap = "mx-auto max-w-[1328px]";
const kick = "m-0 mb-3 text-[13px] font-semibold tracking-[.14em] text-sd-accent-ink uppercase";
const h2 = "m-0 font-sd-display text-4xl leading-[1.02] font-bold tracking-[-.02em] md:text-[52px]";

/** "yyyy-mm-dd" → local date (null if empty). */
const parseDay = (s: string) => {
  if (!s) return null;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });

function Sections() {
  const { t } = useI18n();
  return (
    <>
      <section id="how" className={section} aria-labelledby="sd-how">
        <div className={wrap}>
          <p className={kick}>{t.how.kick}</p>
          <h2 id="sd-how" className={h2}>
            {t.how.title}
          </h2>
          <ol className="mt-10 grid list-none gap-4 p-0 md:grid-cols-3">
            {t.how.steps.map((s, i) => (
              <li key={s.title} className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(31,26,36,.06)]">
                <span className="grid size-10 place-items-center rounded-full bg-sd-ink font-sd-display font-bold text-white">{i + 1}</span>
                <h3 className="mt-4 mb-0 font-sd-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 mb-0 text-sd-mute">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="conditions" className={`${section} border-t border-sd-line`} aria-labelledby="sd-cond">
        <div className={`${wrap} grid gap-10 md:grid-cols-[1fr_1.6fr]`}>
          <div>
            <p className={kick}>{t.conditions.kick}</p>
            <h2 id="sd-cond" className={h2}>
              {t.conditions.title}
            </h2>
          </div>
          <div>
            {t.conditions.faq.map((f) => (
              <details key={f.q} className="group border-b border-sd-line first:border-t">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-sd-display text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl text-sd-accent-ink transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-0 mb-4 max-w-2xl text-sd-mute">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className={`${section} bg-sd-ink text-white`} aria-labelledby="sd-contact">
        <div className={`${wrap} grid gap-10 md:grid-cols-2 md:items-start`}>
          <div>
            <p className="m-0 mb-3 text-[13px] font-semibold tracking-[.14em] text-[#F2A7C3] uppercase">{t.contact.kick}</p>
            <h2 id="sd-contact" className={h2}>
              {t.contact.title}
            </h2>
            <p className="mt-4 text-sd-soft">{t.contact.address}</p>
            <h3 className="mt-6 mb-0 font-sd-display text-lg font-bold">{t.contact.hours}</h3>
            <ul className="mt-2 list-none space-y-1 p-0 text-sd-soft">
              {t.contact.hoursList.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <a
              href={whatsappUrl(t.contact.hello)}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-whatsapp mt-8 inline-flex min-h-12 items-center rounded-xl bg-white px-6 font-semibold text-sd-ink hover:bg-sd-cream"
            >
              {t.contact.whatsapp} ↗︎
            </a>
          </div>
          <iframe
            title={t.contact.mapTitle}
            src="https://maps.google.com/maps?q=Port%20Tanger%20Ville&z=15&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="aspect-[4/3] w-full rounded-3xl border-0 bg-[#2a2430]"
          />
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-sd-line px-4 py-4 text-sm text-sd-mute md:px-14">
        <span>{t.footer.rights}</span>
        <Link href="/demos/straitdrive/credits" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-sd-accent-ink">
          {t.footer.credits}
        </Link>
        <span>
          {t.footer.credit}{" "}
          <Link href="/" className="inline-flex min-h-11 min-w-11 items-center justify-center font-semibold text-sd-ink underline underline-offset-4">
            {t.footer.portfolio}
          </Link>
        </span>
      </footer>
    </>
  );
}

/** Wait `ms` of visible time (the clock stops while the tab is hidden); rejects when aborted. */
function visibleWait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    let left = ms;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) left -= now - last;
      last = now;
      if (signal.aborted) {
        clearInterval(id);
        reject(new DOMException("aborted", "AbortError"));
      } else if (left <= 0) {
        clearInterval(id);
        resolve();
      }
    }, 100);
  });
}

const timeOf = (sky: Sky) => HOUR_PRESETS.find((p) => p.sky === sky)!.time;

function Page() {
  const { t } = useI18n();
  // Defaults are client-only (the page is prerendered): dates +3 → +6 days, the hour of the
  // current mood in Tangier; what the visitor changes is kept on top of them
  const startDefault = useClient(() => addDays(isoDay(new Date()), 3), "");
  const timeDefault = useClient(() => timeOf(skyForHour(tangierHour())), "");
  const [edits, setEdits] = useState<Partial<Search>>({});
  const search: Search = { pickup: "airport", start: startDefault, end: startDefault && addDays(startDefault, 3), time: timeDefault, ...edits };

  const attract = useClient(() => new URLSearchParams(window.location.search).get("attract") === "1", false);
  // ?voiture=<slug>: that car's booking is open until the visitor closes it (undefined = from the URL)
  const urlCar = useClient(() => new URLSearchParams(window.location.search).get("voiture"), null);
  const [bookingState, setBooking] = useState<{ car: Car; init: BookingInit } | null | undefined>(undefined);
  const fromUrl = !attract && urlCar ? carBySlug(urlCar) : undefined;
  const booking = bookingState === undefined ? (fromUrl ? { car: fromUrl, init: {} } : null) : bookingState;

  const [selected, setSelected] = useState<string | null>(null);
  const [car3d, setCar3d] = useState<Car | null>(null);
  const fleetHeading = useRef<HTMLHeadingElement>(null);
  const tripGo = useRef<((i: number) => void) | null>(null);

  // The sky follows the pick-up time
  useEffect(() => {
    if (search.time) document.documentElement.dataset.sdSky = skyForHour(Number.parseInt(search.time, 10));
  }, [search.time]);

  /** Booking filled in from the hero form (a road trip books `days` days from the chosen start). */
  const initFrom = (days?: number): BookingInit => {
    const start = parseDay(search.start) ?? undefined;
    const end = start && days ? parseDay(addDays(search.start, days))! : (parseDay(search.end) ?? undefined);
    return { pickup: search.pickup, start, end, time: search.time || undefined };
  };

  const book = (car: Car, days?: number) => {
    if (attract) return;
    setCar3d(null);
    setBooking({ car, init: initFrom(days) });
  };
  const open3d = (car: Car) => {
    if (!attract && car.model3d) setCar3d(car);
  };
  const toFleet = () => {
    scrollToId("flotte");
    fleetHeading.current?.focus({ preventScroll: true });
  };

  // Attract mode: a short looping scene for the portfolio card preview
  useEffect(() => {
    if (!attract) return;
    const ctrl = new AbortController();
    const wait = (ms: number) => visibleWait(ms, ctrl.signal);
    const setTime = (sky: Sky) => setEdits((e) => ({ ...e, time: timeOf(sky) }));
    (async () => {
      for (;;) {
        window.scrollTo({ top: 0 });
        setSelected(null);
        setTime("night");
        await wait(2000);
        setTime("sunset");
        await wait(3000); // two cars go by
        setSelected("porsche-911");
        await wait(3500);
        setSelected(null);
        scrollToId("roadtrip");
        await wait(1200);
        tripGo.current?.(1);
        await wait(2000);
        tripGo.current?.(2);
        await wait(2300);
      }
    })().catch(() => {});
    return () => ctrl.abort();
  }, [attract]);

  const start = parseDay(search.start);
  const end = parseDay(search.end);

  return (
    <main>
      <CarSideDefs />
      <Corniche search={search} onSearch={setEdits} onSubmit={toFleet} selected={selected} onSelect={setSelected} onBook={book} on3d={open3d} attract={attract} />
      <FleetList start={start} end={end} onBook={book} on3d={open3d} headingRef={fleetHeading} />
      <RoadTrips onBook={book} onAll={toFleet} controlRef={tripGo} attract={attract} />
      <Sections />

      <Dialog open={!!booking} onClose={() => setBooking(null)} labelledBy="sd-book-title" closeLabel={t.detail.close}>
        {booking && (
          <>
            <p className="m-0 text-[13px] font-semibold tracking-[.12em] text-sd-accent-ink uppercase">{t.category[booking.car.category]}</p>
            <h2 id="sd-book-title" className="m-0 mt-1 mb-6 font-sd-display text-3xl font-bold tracking-tight md:text-4xl">
              {booking.car.model} <span className="text-xl font-semibold text-sd-mute">· {formatDH(booking.car.price, t.locale)} {t.perDay}</span>
            </h2>
            <CarDetail key={booking.car.slug} car={booking.car} initial={booking.init} />
          </>
        )}
      </Dialog>
      <Model3DSheet car={car3d} onClose={() => setCar3d(null)} onBook={(c) => book(c)} />
    </main>
  );
}

export function StraitDrive() {
  return (
    <I18nProvider>
      <Page />
    </I18nProvider>
  );
}
