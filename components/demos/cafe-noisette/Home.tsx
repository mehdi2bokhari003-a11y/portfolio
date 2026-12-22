"use client";
/**
 * Welcome screen, opened by the QR code on the table: table number, welcome, round cappuccino photo,
 * the morning set (if the manager shows it) and "See the menu".
 */
import Link from "next/link";
import { itemBySlug, MORNING_PRICE, WELCOME_ITEM } from "@/lib/demos/cafe-noisette/menu";
import { useMenu, useTangierHour } from "@/lib/demos/cafe-noisette/store";
import { Arrow, BASE, Footer, Header, RoundPhoto, useDocTitle, useT } from "./Shared";

const welcome = itemBySlug(WELCOME_ITEM)!;

export function Home() {
  const { lang, t } = useT();
  const { options } = useMenu();
  const hour = useTangierHour();
  useDocTitle(t.meta.home);
  const servedNow = hour !== null && hour >= 7 && hour < 11;

  return (
    <>
      <Header />
      <main className="mx-auto grid w-full max-w-5xl items-center gap-8 px-4 pt-6 md:grid-cols-[1.1fr_1fr] md:gap-12 md:px-8 md:pt-14">
        <div className="cn-fade">
          <p className="inline-flex min-h-9 items-center gap-2 rounded-full bg-cn-card px-3.5 py-1.5 text-[13px] font-medium shadow-[0_1px_0_rgb(43_29_20/0.06)] ring-1 ring-cn-line">
            <span aria-hidden="true" className="size-2 rounded-full bg-cn-caramel" />
            {t.table}
          </p>
          <h1 className="mt-5 font-cn-display text-[44px] leading-[1.02] font-semibold tracking-[-0.01em] md:text-7xl">{t.welcome}</h1>
          <p className="mt-3 text-[15px] font-medium text-cn-mute">{t.subtitle}</p>

          <RoundPhoto photo={welcome.photo} lang={lang} sizes="(min-width: 768px) 440px, 78vw" preload className="mx-auto my-9 w-[78%] max-w-[440px] md:hidden" />

          {options.morningSet && (
            <section aria-labelledby="cn-morning" className="mt-2 rounded-[28px] bg-cn-ink p-5 text-cn-bg md:mt-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="cn-morning" className="font-cn-display text-2xl font-semibold">
                  {t.morning.title}
                </h2>
                <span className="rounded-full bg-cn-bg/12 px-3 py-1 text-[13px] font-semibold ring-1 ring-cn-bg/25">{t.morning.hours}</span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-4">
                <p className="text-[15px] leading-snug text-cn-bg/85">{t.morning.content}</p>
                <p className="shrink-0 text-[28px] leading-none font-extrabold">{t.price(MORNING_PRICE)}</p>
              </div>
              {servedNow && (
                <p className="mt-3 inline-flex items-center gap-2 text-[13px] font-medium text-[#F3C9A4]">
                  <span aria-hidden="true" className="size-2 rounded-full bg-[#F3C9A4]" />
                  {t.morning.now}
                </p>
              )}
            </section>
          )}

          <Link
            href={`${BASE}/carte`}
            className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-cn-caramel px-8 text-base font-semibold text-white shadow-[0_12px_30px_-12px_rgb(168_84_31/0.8)] transition-transform hover:-translate-y-0.5 md:inline-flex md:w-auto"
          >
            {t.seeMenu}
            <Arrow dir="next" />
          </Link>
        </div>

        <RoundPhoto photo={welcome.photo} lang={lang} sizes="(min-width: 768px) 440px, 78vw" className="mx-auto hidden w-full max-w-[440px] md:block" />
      </main>
      <Footer />
    </>
  );
}
