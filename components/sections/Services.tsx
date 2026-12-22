"use client";
/**
 * Services & pricing for businesses: 3 offers (the middle one highlighted), what is included,
 * monthly care plan and pricing note. Each offer opens WhatsApp with a pre-filled message.
 * Content: data/offers.ts.
 *
 * Phone (< 768 px): offers in a horizontal carousel (scroll-snap, each card ~85 % wide so the next
 * one peeks in, pagination dots, no visible scrollbar, keyboard: focus the carousel and use ←/→).
 * Each card lists only what it includes; the full comparison sits behind "Compare plans".
 * Tablet / desktop: unchanged grid + comparison table.
 */
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/providers/LangProvider";
import { type Cell, getOffers } from "@/data/offers";
import { ui } from "@/data/ui";
import { whatsappLink } from "@/lib/whatsapp";

const cell = (v: Cell) => (v === true ? "✓" : v === false ? "—" : v);
/** Column of the comparison table for an offer (the redesign has none). */
const column = { "one-page": 0, complete: 1 } as const;

function CompareTable({ className = "" }: { className?: string }) {
  const lang = useLang();
  const t = ui[lang].services;
  const { comparison, offers } = getOffers(lang);
  const cellLabel = (v: Cell) => (v === true ? t.included : v === false ? t.notIncluded : v);
  return (
    <table className={`w-full border-collapse text-left ${className}`}>
      <caption className="mb-4 text-left font-mono text-xs tracking-[0.2em] text-ink/65 uppercase">{t.whatsIncluded}</caption>
      <thead>
        <tr className="border-b border-ink/20 font-mono text-xs tracking-[0.12em] uppercase">
          <th scope="col" className="py-3 font-normal">
            <span className="sr-only">{t.feature}</span>
          </th>
          <th scope="col" className="w-24 py-3 text-center md:w-48">
            {offers[0].name}
          </th>
          <th scope="col" className="w-24 py-3 text-center md:w-48">
            {offers[1].name}
          </th>
        </tr>
      </thead>
      <tbody>
        {comparison.map((row) => (
          <tr key={row.label} className="border-b border-ink/10">
            <th scope="row" className="py-3 pr-2 font-normal">
              {row.label}
            </th>
            {row.values.map((v, i) => (
              <td key={i} className={`py-3 text-center ${v === true ? "text-accent" : v === false ? "text-ink/40" : "text-ink/80"}`}>
                <span aria-hidden="true">{cell(v)}</span>
                <span className="sr-only">{cellLabel(v)}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Services() {
  const lang = useLang();
  const t = ui[lang].services;
  const { comparison, hosting, maintenance, offers, pricingNote } = getOffers(lang);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Pagination: which card is in view (phone carousel)
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const cards = [...el.querySelectorAll<HTMLElement>("[data-offer]")];
        const left = el.scrollLeft;
        let best = 0;
        cards.forEach((c, i) => {
          if (Math.abs(c.offsetLeft - el.offsetLeft - left) < Math.abs(cards[best].offsetLeft - el.offsetLeft - left)) best = i;
        });
        setActive(best);
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const goTo = (i: number) => {
    const el = scroller.current;
    const card = el?.querySelectorAll<HTMLElement>("[data-offer]")[i];
    if (!el || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section id="services" aria-labelledby="services-title" className="bg-cream px-5 py-14 text-ink md:px-10 md:py-40">
      <div className="mx-auto max-w-[1800px]">
        <div className="grid gap-5 md:grid-cols-12 md:items-end md:gap-6">
          <div className="md:col-span-7">
            <p className="sec-num font-mono text-xs tracking-[0.2em] uppercase">{t.kicker}</p>
            <h2 id="services-title" className="mt-4 font-display text-5xl leading-[0.9] uppercase sm:text-6xl md:text-[9vw] lg:text-8xl">
              {t.title[0]}
              <span className="text-accent">{t.title[1]}</span>
            </h2>
          </div>
          <p className="max-w-xl text-ink/75 md:col-span-5 md:text-lg">
            {t.intro}
            <span className="hidden md:inline"> {t.area}</span>
          </p>
        </div>

        {/* Phone: horizontal carousel. Tablet / desktop: grid. */}
        <div
          ref={scroller}
          role="region"
          aria-roledescription="carousel"
          aria-label={t.offers}
          tabIndex={0}
          className="-mx-5 mt-8 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:mt-20 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {/* Phone: each card keeps its natural height (no empty gap in short cards) */}
          <ul className="flex items-start gap-4 md:grid md:items-stretch md:gap-5 lg:grid-cols-3">
            {offers.map((o, i) => {
              const col = o.id in column ? column[o.id as keyof typeof column] : null;
              return (
                <li
                  key={o.id}
                  data-offer
                  aria-label={`${t.offer} ${i + 1} ${t.of} ${offers.length}: ${o.name}`}
                  className={`flex w-[85%] shrink-0 snap-start flex-col rounded-3xl border p-5 md:w-auto md:p-9 ${o.featured ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white/40"}`}
                >
                  {o.featured && <p className="mb-3 self-start md:mb-4 rounded-full bg-accent px-3 py-1 font-mono text-xs tracking-[0.12em] text-ink uppercase">{t.mostRequested}</p>}
                  <h3 className="font-display text-3xl uppercase md:text-4xl">{o.name}</h3>
                  <p className={`mt-2 text-[15px] md:mt-3 md:text-base ${o.featured ? "text-cream/75" : "text-ink/70"}`}>{o.description}</p>
                  <p className="mt-4 md:mt-8">
                    <span className={`block font-mono text-xs tracking-[0.15em] uppercase ${o.featured ? "text-cream/65" : "text-ink/65"}`}>{o.priceLabel}</span>{" "}
                    <span className="font-display text-4xl uppercase md:text-5xl">{o.price}</span>
                  </p>
                  {col !== null && (
                    // Phone: only what this offer includes (the table is behind "Compare plans")
                    <ul className={`mt-4 space-y-1 text-sm md:hidden ${o.featured ? "text-cream/80" : "text-ink/75"}`} aria-label={t.included}>
                      {comparison
                        .filter((row) => row.values[col] !== false)
                        .map((row) => (
                          <li key={row.label} className="flex gap-2">
                            <span aria-hidden="true" className="text-accent">
                              ✓
                            </span>
                            <span>
                              {row.label}
                              {typeof row.values[col] === "string" && <span className="opacity-75"> ({row.values[col]})</span>}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                  {/* Phone: spacer pushes the button to the bottom so all cards line up; desktop spacing unchanged */}
                  <div aria-hidden="true" className="mt-auto pt-5 md:pt-0" />
                  <a
                    href={whatsappLink(o.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-12 items-center justify-center rounded-full px-4 font-semibold transition-colors md:mt-8 md:px-6 ${o.featured ? "bg-cream text-ink hover:bg-accent" : "bg-ink text-cream hover:bg-accent hover:text-ink"}`}
                  >
                    {t.ask} <span aria-hidden="true">&nbsp;↗</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Pagination dots (phone): 44 px tap targets around 8 px dots */}
        <div className="mt-2 flex justify-center md:hidden" role="group" aria-label={t.chooseOffer}>
          {offers.map((o, i) => (
            <button
              key={o.id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${t.showOffer} ${i + 1}: ${o.name}`}
              aria-current={active === i ? "true" : undefined}
              className="grid size-11 place-items-center"
            >
              <span className={`block h-2 rounded-full transition-all ${active === i ? "w-6 bg-ink" : "w-2 bg-ink/30"}`} />
            </button>
          ))}
        </div>

        {/* Full comparison: accordion on phones, table on tablet / desktop */}
        <details className="group mt-4 rounded-2xl border border-ink/15 md:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 font-semibold [&::-webkit-details-marker]:hidden">
            {t.compare}
            <span aria-hidden="true" className="font-mono text-xl text-accent transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="px-5 pb-5 text-sm">
            <CompareTable />
            <p className="mt-4 text-ink/70">{hosting}</p>
          </div>
        </details>
        <div className="mt-14 hidden md:block">
          <CompareTable />
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-3xl bg-ink p-5 text-cream md:mt-14 md:flex-row md:items-center md:justify-between md:p-9">
          <p>
            <strong className="font-display text-2xl uppercase md:text-3xl">{maintenance.title}</strong>
            <span className="mt-1 block text-cream/75">{maintenance.text}</span>
          </p>
          <p className="hidden max-w-md text-sm text-cream/65 md:block">{hosting}</p>
        </div>
        <p className="mt-5 max-w-2xl text-[15px] text-ink/75 md:mt-6 md:text-base">{pricingNote}</p>
      </div>
    </section>
  );
}
