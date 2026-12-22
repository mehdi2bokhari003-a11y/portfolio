"use client";
/** Welcome screen, opened by the QR code on the table: table number, welcome, photo, "See the menu". */
import Link from "next/link";
import { WELCOME_PHOTO } from "@/lib/demos/maison-ambre/menu";
import { BASE, DishPhoto, Footer, Header, useDocTitle, useT } from "./Shared";

const ICONS = [
  // clock
  <path key="c" d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
  // camera
  <path key="p" d="M4 8h3l2-3h6l2 3h3v11H4V8Zm8 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />,
  // globe
  <path key="g" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z" />,
];

export function Home() {
  const { lang, t } = useT();
  useDocTitle(t.meta.home);

  return (
    <>
      <Header />
      <main className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 pt-6 md:grid-cols-[1.05fr_1fr] md:gap-12 md:px-8 md:pt-14">
        <div className="ma-fade">
          <p className="inline-flex items-center gap-2 rounded-full border border-ma-amber/40 bg-ma-card px-3.5 py-2 text-[13px] text-ma-ivory">
            <span aria-hidden="true" className="size-2 rounded-full bg-ma-amber shadow-[0_0_10px_2px_rgb(242_168_59/0.7)]" />
            {t.table}
          </p>
          <h1 className="mt-5 font-ma-display text-[44px] leading-[1.05] md:text-7xl">{t.welcome}</h1>
          <p className="mt-3 text-sm tracking-[0.2em] text-ma-amber uppercase">{t.subtitle}</p>

          <DishPhoto photo={WELCOME_PHOTO} lang={lang} sizes="(min-width: 768px) 420px, 80vw" preload className="mx-auto my-10 w-[78%] max-w-[420px] md:hidden" />

          <ul className="mt-2 grid gap-2.5 md:mt-8">
            {t.infos.map((info, i) => (
              <li key={info} className="flex items-center gap-3 rounded-2xl border border-ma-line bg-ma-card px-4 py-3 text-[15px]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5 shrink-0 text-ma-amber">
                  {ICONS[i]}
                </svg>
                {info}
              </li>
            ))}
          </ul>

          <Link
            href={`${BASE}/carte`}
            className="mt-7 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-ma-amber px-8 text-base font-semibold text-ma-bg shadow-[0_10px_34px_-10px_rgb(242_140_50/0.9)] transition-transform hover:-translate-y-0.5 md:w-auto md:inline-flex"
          >
            {t.seeMenu}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5 rtl:-scale-x-100">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        <DishPhoto photo={WELCOME_PHOTO} lang={lang} sizes="(min-width: 768px) 460px, 80vw" className="mx-auto hidden w-full max-w-[460px] md:block" />
      </main>
      <Footer />
    </>
  );
}
