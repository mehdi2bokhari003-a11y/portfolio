"use client";
/**
 * Contact: giant title, WhatsApp as the main action (clients), clickable email with a copy
 * button, social links and CV download (recruiters).
 */
import { useState } from "react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { useLang } from "@/components/providers/LangProvider";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import { whatsappDisplay, whatsappLink } from "@/lib/whatsapp";

/** hasCv: the CV PDF exists in public/ (checked on the server by app/page.tsx). */
export function Contact({ hasCv }: { hasCv: boolean }) {
  const lang = useLang();
  const t = ui[lang];
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`; // clipboard not available → open the mail app
    }
  }

  const socials = [{ label: "LinkedIn", href: site.links.linkedin }];

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-cream px-5 pt-24 pb-16 text-ink md:px-10 md:pt-40">
      <div className="mx-auto max-w-[1800px]">
        <p className="sec-num font-mono text-xs tracking-[0.2em] uppercase">{t.contact.kicker}</p>
        <h2 id="contact-title" className="mt-6 font-display text-[17vw] leading-[0.85] uppercase md:text-[12.5vw]">
          {t.contact.title[0]}
          <span className="text-accent">{t.contact.title[1]}</span>
        </h2>

        <div className="mt-10 flex flex-col gap-5 md:mt-14 md:flex-row md:items-center">
          <MagneticButton>
            <a
              href={whatsappLink(t.whatsappHello)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center gap-3 rounded-full bg-[#25D366] px-8 text-lg font-semibold text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              <WhatsAppIcon /> {t.chatWhatsapp}
            </a>
          </MagneticButton>
          <p className="text-ink/75">
            {whatsappDisplay()} · {site.serviceArea[lang]}
            {site.booking && (
              <>
                {" · "}
                <a href={site.booking} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {t.contact.bookCall}
                </a>
              </>
            )}
          </p>
        </div>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-2 md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-ink/65 uppercase">{t.contact.email}</p>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${site.email}`}
                className="inline-flex min-h-11 items-center text-[6.2vw] leading-tight font-medium tracking-tight underline decoration-1 underline-offset-[0.2em] hover:decoration-2 md:text-[2.6vw]"
              >
                {site.email}
              </a>
              {/* 44 px tap area around the same-looking pill */}
              <button type="button" onClick={copy} className="group/copy inline-flex min-h-11 items-center">
                <span className="rounded-full border border-ink/30 px-4 py-2 font-mono text-xs tracking-[0.12em] uppercase transition-colors group-hover/copy:bg-ink group-hover/copy:text-cream">
                  {copied ? `${t.contact.copied} ✓` : t.contact.copy}
                </span>
              </button>
              {/* Announces "copied" to screen-reader users */}
              <span role="status" className="sr-only">
                {copied ? t.contact.copiedStatus : ""}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-6 md:items-end">
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-6 font-mono text-sm tracking-[0.12em] uppercase">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="group/s inline-flex min-h-11 items-center">
                      <span className="border-b border-ink/40 pb-1 group-hover/s:border-ink">{s.label} ↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {hasCv && (
            <MagneticButton className="for-recruiter">
              <a
                href={site.cv}
                download
                className="inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 font-semibold text-cream transition-colors hover:bg-accent hover:text-ink"
              >
                {t.downloadCv} <span aria-hidden="true">↓</span>
              </a>
            </MagneticButton>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
