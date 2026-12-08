"use client";
/**
 * StraitDrive — fictitious car rental agency in Tangier (portfolio live demo).
 * Dark interactive parking hero, then light sections: how it works, documents & conditions, contact.
 */
import Link from "next/link";
import { I18nProvider, useI18n } from "./I18n";
import { ParkingExplorer } from "./ParkingExplorer";
import { whatsappUrl } from "@/lib/demos/straitdrive/site";

const section = "px-4 py-16 md:px-8 md:py-24";
const wrap = "mx-auto max-w-6xl";
const kick = "m-0 text-sm font-bold tracking-wide text-sd-go-ink uppercase";
const h2 = "mt-2 font-sd-display text-3xl font-bold tracking-tight md:text-5xl";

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
              <li key={s.title} className="rounded-3xl border border-sd-ink/10 bg-white p-6">
                <span className="grid size-10 place-items-center rounded-full bg-sd-go font-sd-display font-bold text-sd-ink">{i + 1}</span>
                <h3 className="mt-4 font-sd-display text-xl font-bold">{s.title}</h3>
                <p className="mt-2 mb-0 text-sd-mute">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="conditions" className={`${section} border-t border-sd-ink/10`} aria-labelledby="sd-cond">
        <div className={`${wrap} grid gap-10 md:grid-cols-[1fr_1.6fr]`}>
          <div>
            <p className={kick}>{t.conditions.kick}</p>
            <h2 id="sd-cond" className={h2}>
              {t.conditions.title}
            </h2>
          </div>
          <div>
            {t.conditions.faq.map((f) => (
              <details key={f.q} className="group border-b border-sd-ink/15 first:border-t">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-sd-display text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl text-sd-go-ink transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-0 mb-4 max-w-2xl text-sd-mute">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className={`${section} bg-sd-petrol text-white`} aria-labelledby="sd-contact">
        <div className={`${wrap} grid gap-10 md:grid-cols-2 md:items-start`}>
          <div>
            <p className="m-0 text-sm font-bold tracking-wide text-sd-go uppercase">{t.contact.kick}</p>
            <h2 id="sd-contact" className={h2}>
              {t.contact.title}
            </h2>
            <p className="mt-4 text-white/80">{t.contact.address}</p>
            <h3 className="mt-6 font-sd-display text-lg font-bold">{t.contact.hours}</h3>
            <ul className="mt-2 list-none space-y-1 p-0 text-white/80">
              {t.contact.hoursList.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <a
              href={whatsappUrl(t.contact.hello)}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-whatsapp mt-8 inline-flex min-h-12 items-center rounded-full bg-sd-go px-6 font-bold text-sd-ink hover:opacity-90"
            >
              {t.contact.whatsapp} ↗︎
            </a>
          </div>
          <iframe
            title={t.contact.mapTitle}
            src="https://maps.google.com/maps?q=Port%20Tanger%20Ville&z=15&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="aspect-[4/3] w-full rounded-3xl border-0 bg-sd-night"
          />
        </div>
      </section>

      <footer className="flex flex-wrap justify-between gap-3 bg-sd-night px-4 py-6 text-sm text-white/75 md:px-8">
        <span>{t.footer.rights}</span>
        <span className="flex flex-wrap items-center gap-x-5">
          <span>
            {t.footer.credit}{" "}
            <Link href="/" className="inline-flex min-h-11 min-w-11 items-center justify-center text-white underline underline-offset-4">
              {t.footer.portfolio}
            </Link>
          </span>
          <Link href="/demos/straitdrive/credits" className="inline-flex min-h-11 items-center text-white underline underline-offset-4">
            {t.footer.credits}
          </Link>
        </span>
      </footer>
    </>
  );
}

export function StraitDrive() {
  return (
    <I18nProvider>
      <main>
        <ParkingExplorer />
        <Sections />
      </main>
    </I18nProvider>
  );
}
