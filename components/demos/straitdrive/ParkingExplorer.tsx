"use client";
/**
 * StraitDrive hero: the parking lot is the menu.
 *
 * - Mouse: hover a car → it lights up (headlights + outline) and its card appears; click → animated
 *   zoom towards the car (computed transform-origin), then the detail view.
 * - Touch: first tap → card, its button opens the car.
 * - Keyboard: the cars are one tab stop (roving tabindex); arrows move between cars, Enter opens,
 *   Escape goes back (focus returns to the car).
 * - Filters (category, gearbox, max budget): non-matching cars fade out.
 * - Shareable link: ?voiture=<slug> opens the detail directly; going back cleans the URL.
 * - Attract mode (?attract=1, portfolio preview): a ~14 s loop through the same functions (hover 4 cars,
 *   SUV filter, open a car, change colour, pick dates, back). Never moves the focus nor rewrites the
 *   URL, pauses when the tab is hidden, stops at the first interaction, off with reduced motion.
 * - Reduced motion: no zoom, no animation, direct opening.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { carBySlug, FLEET, STATUS_COLOR } from "@/lib/demos/straitdrive/fleet";
import { type Filters, isFiltered, matches, NO_FILTERS, PRICE_STEPS } from "@/lib/demos/straitdrive/filters";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { PORTFOLIO_URL } from "@/lib/demos/straitdrive/site";
import { CarDetail, type CarDetailHandle } from "./CarDetail";
import { useI18n } from "./I18n";
import { ParkingScene } from "./ParkingScene";

const PARAM = "voiture";
const TIP_W = 264;
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function writeUrl(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set(PARAM, slug);
  else url.searchParams.delete(PARAM);
  window.history.replaceState(window.history.state, "", url);
}

export function ParkingExplorer() {
  const { t, toggle } = useI18n();
  const hero = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const detail = useRef<CarDetailHandle>(null);
  const cars = useRef(new Map<string, SVGPolygonElement>());
  const hideTimer = useRef(0);
  const pointer = useRef<string>("mouse");
  const quietFocus = useRef(false);
  const current = useRef<string | null>(null);
  const attractRef = useRef(false);

  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [tip, setTip] = useState<{ slug: string | null; on: boolean; left: number; top: number }>({ slug: null, on: false, left: 0, top: 0 });
  const [active, setActive] = useState(FLEET[0].slug);
  const [zoom, setZoom] = useState(false);
  const [detailOn, setDetailOn] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [origin, setOrigin] = useState("50% 50%");
  const [instant, setInstant] = useState(false);
  const [attract, setAttract] = useState(false);

  const dimmed = useMemo(() => new Set(FLEET.filter((c) => !matches(c, filters)).map((c) => c.slug)), [filters]);
  const money = useCallback((v: number) => formatDH(v, t.locale), [t.locale]);

  const register = useCallback((slug: string, el: SVGPolygonElement | null) => {
    if (el) cars.current.set(slug, el);
    else cars.current.delete(slug);
  }, []);

  /* ---------- floating card ---------- */
  const hideTip = useCallback(() => setTip((s) => (s.on ? { ...s, on: false } : s)), []);
  const showTip = useCallback((slug: string) => {
    window.clearTimeout(hideTimer.current);
    const el = cars.current.get(slug);
    const h = hero.current;
    if (!el || !h) return;
    const r = el.getBoundingClientRect();
    const hb = h.getBoundingClientRect();
    const H = tipRef.current?.offsetHeight || 190;
    let left = r.right - hb.left + 12;
    let top = r.top - hb.top + r.height / 2 - H / 2;
    if (left + TIP_W > Math.min(hb.width, window.innerWidth - hb.left) - 12) left = r.left - hb.left - TIP_W - 12;
    if (left < 12) {
      left = r.left - hb.left + r.width / 2 - TIP_W / 2;
      top = r.bottom - hb.top + 10;
    }
    left = Math.min(Math.max(left, 12), Math.max(12, Math.min(hb.width, window.innerWidth) - TIP_W - 12));
    top = Math.min(Math.max(top, Math.max(0, -hb.top) + 12), Math.max(12, Math.min(hb.height, window.innerHeight - hb.top) - H - 12));
    setTip({ slug, on: true, left, top });
  }, []);
  const scheduleHide = useCallback(
    (ms: number) => {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = window.setTimeout(hideTip, ms);
    },
    [hideTip],
  );

  /* ---------- open / close ---------- */
  const originOf = (slug: string) => {
    const el = cars.current.get(slug);
    const svg = el?.ownerSVGElement;
    if (!el || !svg) return "50% 50%";
    const r = el.getBoundingClientRect();
    const sb = svg.getBoundingClientRect();
    return `${r.left + r.width / 2 - sb.left}px ${r.top + r.height / 2 - sb.top}px`;
  };

  const openCar = useCallback(
    (slug: string, opts: { instant?: boolean; attract?: boolean } = {}) => {
      if (!carBySlug(slug)) return;
      const still = opts.instant || reducedMotion();
      window.clearTimeout(hideTimer.current);
      hideTip();
      setOrigin(originOf(slug));
      if (!opts.attract && window.scrollY > 10) window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      if (opts.instant) {
        setInstant(true);
        requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
      }
      current.current = slug;
      setActive(slug);
      setOpenSlug(slug);
      setZoom(true);
      setDetailOn(true);
      if (opts.attract) return; // tour: no URL change, no focus move
      writeUrl(slug);
      window.setTimeout(() => backRef.current?.focus({ preventScroll: true }), still ? 0 : 900);
    },
    [hideTip],
  );

  const closeCar = useCallback((opts: { attract?: boolean } = {}) => {
    const slug = current.current;
    current.current = null;
    setDetailOn(false);
    if (!opts.attract) writeUrl(null);
    window.setTimeout(
      () => {
        setZoom(false);
        if (slug && !opts.attract) {
          setActive(slug);
          quietFocus.current = true;
          cars.current.get(slug)?.focus({ preventScroll: true });
        }
      },
      reducedMotion() ? 0 : 250,
    );
  }, []);

  const step = useCallback((d: 1 | -1) => {
    const i = FLEET.findIndex((c) => c.slug === current.current);
    const next = FLEET[(i + d + FLEET.length) % FLEET.length].slug;
    current.current = next;
    setOpenSlug(next);
    setActive(next);
    setOrigin(originOf(next));
    if (!attractRef.current) writeUrl(next);
  }, []);

  /* ---------- wiring ---------- */
  // Page scroll is locked while the detail is open
  useEffect(() => {
    if (!detailOn) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCar({ attract: attractRef.current });
      const target = e.target as Element | null;
      if (target?.closest("input, select, textarea")) return;
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [detailOn, closeCar, step]);

  // ?voiture=<slug> opens the car directly
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get(PARAM);
    if (slug && carBySlug(slug)) requestAnimationFrame(() => openCar(slug, { instant: true }));
    else if (params.has(PARAM)) writeUrl(null);
  }, [openCar]);

  // Phones: the parking is wider than the screen — start centred on the cars
  useEffect(() => {
    const el = scroller.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, []);

  useEffect(() => {
    const onDown = (e: PointerEvent) => (pointer.current = e.pointerType || "mouse");
    window.addEventListener("pointerdown", onDown, { capture: true, passive: true });
    window.addEventListener("resize", hideTip);
    return () => {
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("resize", hideTip);
    };
  }, [hideTip]);

  // Attract mode: the tour, through the same functions as a visitor
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("attract") !== "1" || reducedMotion()) return;
    attractRef.current = true;
    queueMicrotask(() => setAttract(true));
    let stopped = false;
    const timers: number[] = [];
    // Waits `ms` of VISIBLE time: the tour pauses while the tab is hidden
    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        let left = ms;
        const tick = () => {
          if (stopped) return;
          if (!document.hidden) left -= 100;
          if (left <= 0) resolve();
          else timers.push(window.setTimeout(tick, 100));
        };
        timers.push(window.setTimeout(tick, 100));
      });
    const run = async () => {
      await wait(1000);
      while (!stopped) {
        for (const slug of ["kia-picanto", "dacia-logan", "dacia-duster", "peugeot-3008"]) {
          showTip(slug);
          await wait(800);
          if (stopped) return;
        }
        hideTip();
        setFilters({ ...NO_FILTERS, category: "suv" });
        await wait(1300);
        if (stopped) return;
        openCar("kia-sportage", { attract: true });
        await wait(1700);
        if (stopped) return;
        detail.current?.setColor(1);
        await wait(900);
        if (stopped) return;
        detail.current?.setColor(2);
        await wait(900);
        if (stopped) return;
        detail.current?.setRange(3, 8); // 8 days: the −10 % appears in the summary
        await wait(2600);
        if (stopped) return;
        closeCar({ attract: true });
        await wait(1300);
        setFilters(NO_FILTERS);
        await wait(900);
      }
    };
    const stop = () => {
      stopped = true;
      timers.forEach((id) => window.clearTimeout(id));
      events.forEach((e) => window.removeEventListener(e, stop));
      attractRef.current = false;
      setAttract(false);
      document.documentElement.classList.remove("demo-attract");
    };
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    run();
    return stop;
  }, [openCar, closeCar, showTip, hideTip]);

  const carLabel = (slug: string) => {
    const c = carBySlug(slug)!;
    return t.hero.carLabel(c.model, t.category[c.category], money(c.price), t.status[c.status]);
  };

  const onKey = (slug: string, e: React.KeyboardEvent) => {
    const i = FLEET.findIndex((c) => c.slug === slug);
    const move = (j: number) => {
      e.preventDefault();
      const next = FLEET[(j + FLEET.length) % FLEET.length].slug;
      setActive(next);
      cars.current.get(next)?.focus();
    };
    if (e.key === "ArrowRight" || e.key === "ArrowDown") move(i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") move(i - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(FLEET.length - 1);
    else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openCar(slug);
    } else if (e.key === "Escape") hideTip();
  };

  const tipCar = tip.slug ? carBySlug(tip.slug) : null;
  const open = openSlug ? carBySlug(openSlug) : null;
  const shown = FLEET.length - dimmed.size;
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors ${on ? "border-sd-go bg-sd-go text-sd-ink" : "border-white/25 text-white hover:border-white/60"}`;

  return (
    <>
      <section
        ref={hero}
        id="top"
        aria-label={t.hero.parkingLabel}
        className={`relative overflow-hidden bg-sd-night text-white md:h-svh md:min-h-[680px] ${zoom ? "sd-zoom" : ""} ${instant ? "sd-instant" : ""}`}
      >
        {/* Top bars */}
        <div className="sd-fade relative z-10 md:absolute md:inset-x-0 md:top-0">
          <div className="sd-banner flex min-h-9 items-center justify-between gap-3 bg-black/60 px-4 text-xs text-white/80 md:px-8">
            <p className="m-0 py-1.5">{t.banner.text}</p>
            <a href={PORTFOLIO_URL} className="inline-flex min-h-11 shrink-0 items-center font-bold text-sd-go">
              {t.banner.back}
            </a>
          </div>
          <nav aria-label="StraitDrive" className="flex items-center gap-2 px-4 py-2 md:px-8">
            <a href="#top" className="mr-auto inline-flex min-h-11 items-center gap-2 font-sd-display text-xl font-bold tracking-tight">
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-md bg-sd-go text-sm text-sd-ink">
                S
              </span>
              StraitDrive
            </a>
            <a href="#how" className="hidden min-h-11 items-center px-2 text-sm text-white/80 hover:text-white md:inline-flex">
              {t.nav.how}
            </a>
            <a href="#conditions" className="hidden min-h-11 items-center px-2 text-sm text-white/80 hover:text-white md:inline-flex">
              {t.nav.conditions}
            </a>
            <a href="#contact" className="hidden min-h-11 items-center px-2 text-sm text-white/80 hover:text-white md:inline-flex">
              {t.nav.contact}
            </a>
            <button type="button" onClick={toggle} className="min-h-11 min-w-11 rounded-full border border-white/30 px-3 text-sm font-bold hover:bg-white/10">
              {t.nav.switchTo}
              <span className="sr-only" lang={t.nav.switchTo.toLowerCase()}>
                , {t.nav.switchLabel}
              </span>
            </button>
          </nav>
        </div>

        {/* Title + filters (above the parking) */}
        <div className="sd-fade relative z-10 px-4 pt-2 pb-4 md:absolute md:top-[124px] md:left-8 md:max-w-[440px] md:p-0">
          <p className="m-0 text-sm font-medium tracking-wide text-sd-go uppercase">{t.hero.kicker}</p>
          <h1 className="mt-2 font-sd-display text-4xl leading-[1.02] font-bold tracking-tight md:text-6xl">{t.hero.title}</h1>
          <p className="mt-3 max-w-md text-white/80">{t.hero.intro}</p>

          <fieldset className="mt-5" disabled={attract}>
            <legend className="sr-only">{t.filters.label}</legend>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.filters.category}>
              {(["all", "city", "sedan", "suv", "van"] as const).map((c) => (
                <button key={c} type="button" aria-pressed={filters.category === c} onClick={() => setFilters((f) => ({ ...f, category: c }))} className={chip(filters.category === c)}>
                  {c === "all" ? t.filters.all : t.category[c]}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="text-xs text-white/75">
                {t.filters.gearbox}
                <select
                  value={filters.gearbox}
                  onChange={(e) => setFilters((f) => ({ ...f, gearbox: e.target.value as Filters["gearbox"] }))}
                  className="mt-1 block min-h-11 rounded-lg border border-white/25 bg-sd-night px-3 text-sm text-white"
                >
                  <option value="all">{t.filters.allGear}</option>
                  <option value="manual">{t.gearbox.manual}</option>
                  <option value="auto">{t.gearbox.auto}</option>
                </select>
              </label>
              <label className="text-xs text-white/75">
                {t.filters.budget}
                <select
                  value={filters.maxPrice}
                  onChange={(e) => setFilters((f) => ({ ...f, maxPrice: +e.target.value }))}
                  className="mt-1 block min-h-11 rounded-lg border border-white/25 bg-sd-night px-3 text-sm text-white"
                >
                  {PRICE_STEPS.map((p) => (
                    <option key={p} value={p}>
                      ≤ {money(p)}
                    </option>
                  ))}
                </select>
              </label>
              {isFiltered(filters) && (
                <button type="button" onClick={() => setFilters(NO_FILTERS)} className="min-h-11 rounded-lg px-3 text-sm text-white/80 underline underline-offset-4 hover:text-white">
                  {t.filters.reset}
                </button>
              )}
            </div>
            <p className="mt-2 text-sm text-white/75" aria-live="polite">
              {t.filters.count(shown)}
            </p>
          </fieldset>
        </div>

        {/* Parking: full screen from tablet up; on phones a wider scene you scroll sideways */}
        <div
          ref={scroller}
          className="h-[460px] overflow-x-auto [scrollbar-width:none] md:absolute md:inset-0 md:h-auto md:overflow-hidden [&::-webkit-scrollbar]:hidden"
        >
          <ParkingScene
            label={t.hero.parkingLabel}
            carsLabel={t.hero.carsLabel}
            carLabel={carLabel}
            highlighted={tip.on ? tip.slug : null}
            active={active}
            dimmed={dimmed}
            register={register}
            onPoint={showTip}
            onLeave={() => scheduleHide(260)}
            onTap={(slug) => {
              if (pointer.current === "mouse") openCar(slug);
              else {
                setActive(slug);
                showTip(slug);
              }
            }}
            onFocusCar={(slug) => {
              setActive(slug);
              if (quietFocus.current) quietFocus.current = false;
              else showTip(slug);
            }}
            onKey={onKey}
            onBlurOut={(to) => {
              if (!(to instanceof Node && tipRef.current?.contains(to))) scheduleHide(200);
            }}
            className="block h-full w-[980px] max-w-none md:w-full"
            style={{ transformOrigin: origin }}
          />
        </div>

        {/* Legend */}
        <div className="sd-fade relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 py-3 text-sm md:absolute md:bottom-5 md:left-1/2 md:w-max md:-translate-x-1/2 md:rounded-full md:border md:border-white/15 md:bg-black/55 md:px-5 md:py-2 md:backdrop-blur">
          <span className="hidden md:inline">{t.hero.hintPointer}</span>
          <span className="md:hidden">
            {t.hero.hintTouch} · {t.hero.scrollHint} ↔
          </span>
          {(["available", "rented", "maintenance"] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <i aria-hidden="true" className="inline-block size-2.5 rounded-full" style={{ background: STATUS_COLOR[s] }} />
              {t.status[s]}
            </span>
          ))}
        </div>

        {/* Floating car card */}
        <div
          ref={tipRef}
          className={`sd-tip absolute z-20 w-[264px] rounded-2xl border border-white/15 bg-[rgba(6,18,24,.94)] p-4 shadow-[0_20px_50px_rgba(0,0,0,.5)] ${tip.on && tipCar ? "opacity-100" : "pointer-events-none opacity-0"}`}
          style={{ left: tip.left, top: tip.top }}
          aria-hidden={!tip.on}
          onPointerEnter={() => window.clearTimeout(hideTimer.current)}
          onPointerLeave={() => scheduleHide(200)}
        >
          <div aria-live="polite" aria-atomic="true">
            {tipCar && (
              <>
                <p className="m-0 text-xs text-white/70">{t.category[tipCar.category]}</p>
                <p className="m-0 font-sd-display text-lg font-bold">{tipCar.model}</p>
                <p className="mt-1 mb-0 text-sm text-white/80">
                  {t.gearbox[tipCar.gearbox]} · {t.fuel[tipCar.fuel]} · {t.tip.seats(tipCar.seats)}
                </p>
                <p className="mt-2 mb-0 flex items-center justify-between gap-2">
                  <span>
                    <b className="font-sd-display text-xl">{money(tipCar.price)}</b> <span className="text-sm text-white/70">{t.perDay}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <i aria-hidden="true" className="inline-block size-2 rounded-full" style={{ background: STATUS_COLOR[tipCar.status] }} />
                    {t.status[tipCar.status]}
                  </span>
                </p>
                <button
                  type="button"
                  tabIndex={tip.on ? 0 : -1}
                  onClick={() => tip.slug && openCar(tip.slug)}
                  className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full bg-sd-go font-bold text-sd-ink hover:opacity-90"
                >
                  {t.tip.view}
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Detail view (full screen) */}
      {open && (
        <div
          className="sd-detail fixed inset-0 z-50 overflow-y-auto bg-sd-night text-white"
          data-on={detailOn}
          aria-hidden={!detailOn}
          inert={!detailOn}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sd-detail-title"
        >
          <div className="mx-auto max-w-6xl px-4 pt-4 pb-16 md:px-8 md:pt-6">
            <div className="flex flex-wrap items-center gap-2">
              <button ref={backRef} type="button" onClick={() => closeCar({ attract })} className="inline-flex min-h-11 items-center rounded-full border border-white/25 px-4 hover:bg-white/10">
                {t.detail.back}
              </button>
              <div className="ml-auto flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label={t.detail.prev} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10">
                  ←
                </button>
                <button type="button" onClick={() => step(1)} aria-label={t.detail.next} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10">
                  →
                </button>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="m-0 text-sm text-sd-go">
                  {t.category[open.category]} · {t.gearbox[open.gearbox]}
                </p>
                <h2 id="sd-detail-title" className="m-0 font-sd-display text-4xl font-bold tracking-tight md:text-5xl">
                  {open.model}
                </h2>
              </div>
              <p className="m-0">
                <b className="font-sd-display text-3xl">{money(open.price)}</b> <span className="text-white/70">{t.perDay}</span>
              </p>
            </div>
            <div className="mt-6">
              <CarDetail key={open.slug} ref={detail} car={open} attract={attract} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
