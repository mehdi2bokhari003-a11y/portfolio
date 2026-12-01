/**
 * Services & pricing for businesses: 3 offers (the middle one highlighted), what is included
 * (table on desktop, list under each card on phones), monthly care plan and pricing note.
 * Each offer opens WhatsApp with a pre-filled message. Content: data/offers.ts.
 */
import { comparison, hosting, maintenance, offers, pricingNote, type Cell } from "@/data/offers";
import { site } from "@/data/site";
import { whatsappLink } from "@/lib/whatsapp";

const cell = (v: Cell) => (v === true ? "✓" : v === false ? "—" : v);
const cellLabel = (v: Cell) => (v === true ? "Included" : v === false ? "Not included" : v);
/** Column of the comparison table for an offer (the redesign has none). */
const column = { "one-page": 0, complete: 1 } as const;

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="bg-cream px-5 py-24 text-ink md:px-10 md:py-40">
      <div className="mx-auto max-w-[1800px]">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="font-mono text-xs tracking-[0.2em] uppercase">(03) — Services &amp; pricing</p>
            <h2 id="services-title" className="mt-4 font-display text-6xl leading-[0.9] uppercase md:text-8xl">
              Websites for <span className="text-accent">businesses</span>
            </h2>
          </div>
          <p className="max-w-xl text-lg text-ink/75 md:col-span-5">
            A fast website that brings you customers, built and followed up by one person based in Tangier. Serving {site.serviceArea}.
          </p>
        </div>

        <ul className="mt-14 grid gap-5 md:mt-20 lg:grid-cols-3">
          {offers.map((o) => {
            const col = o.id in column ? column[o.id as keyof typeof column] : null;
            return (
              <li
                key={o.id}
                className={`flex flex-col rounded-3xl border p-7 md:p-9 ${o.featured ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white/40"}`}
              >
                {o.featured && <p className="mb-4 self-start rounded-full bg-accent px-3 py-1 font-mono text-xs tracking-[0.12em] text-ink uppercase">Most requested</p>}
                <h3 className="font-display text-4xl uppercase">{o.name}</h3>
                <p className={`mt-3 ${o.featured ? "text-cream/75" : "text-ink/70"}`}>{o.description}</p>
                <p className="mt-8">
                  <span className={`block font-mono text-xs tracking-[0.15em] uppercase ${o.featured ? "text-cream/65" : "text-ink/65"}`}>{o.priceLabel}</span>
                  <span className="font-display text-5xl uppercase">{o.price}</span>
                </p>
                {col !== null && (
                  // On phones the comparison table is hidden: each card lists what it includes
                  <ul className={`mt-6 space-y-1.5 text-sm md:hidden ${o.featured ? "text-cream/80" : "text-ink/75"}`}>
                    {comparison.map((row) => (
                      <li key={row.label} className="flex gap-2">
                        <span aria-hidden="true" className={row.values[col] === false ? "opacity-40" : "text-accent"}>
                          {cell(row.values[col])}
                        </span>
                        <span className={row.values[col] === false ? "line-through decoration-1" : undefined}>
                          <span className="sr-only">{cellLabel(row.values[col])}: </span>
                          {row.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href={whatsappLink(o.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-8 inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-colors ${o.featured ? "bg-cream text-ink hover:bg-accent" : "bg-ink text-cream hover:bg-accent hover:text-ink"}`}
                >
                  Ask on WhatsApp <span aria-hidden="true">&nbsp;↗</span>
                </a>
              </li>
            );
          })}
        </ul>

        {/* What's included: one-page vs full website (desktop / tablet) */}
        <div className="mt-14 hidden md:block">
          <table className="w-full border-collapse text-left">
            <caption className="mb-4 text-left font-mono text-xs tracking-[0.2em] text-ink/65 uppercase">What&apos;s included</caption>
            <thead>
              <tr className="border-b border-ink/20 font-mono text-xs tracking-[0.12em] uppercase">
                <th scope="col" className="py-3 font-normal">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="w-48 py-3 text-center">{offers[0].name}</th>
                <th scope="col" className="w-48 py-3 text-center">{offers[1].name}</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.label} className="border-b border-ink/10">
                  <th scope="row" className="py-3 font-normal">{row.label}</th>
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
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-3xl bg-ink p-7 text-cream md:mt-14 md:flex-row md:items-center md:justify-between md:p-9">
          <p>
            <strong className="font-display text-3xl uppercase">{maintenance.title}</strong>
            <span className="mt-1 block text-cream/75">{maintenance.text}</span>
          </p>
          <p className="max-w-md text-sm text-cream/65">{hosting}</p>
        </div>
        <p className="mt-6 max-w-2xl text-ink/75">{pricingNote}</p>
      </div>
    </section>
  );
}
