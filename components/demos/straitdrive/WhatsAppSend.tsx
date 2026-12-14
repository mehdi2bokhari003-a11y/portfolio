"use client";
/**
 * "Book on WhatsApp" for a fictional agency: instead of opening WhatsApp with no one to write to,
 * the button shows what the agency would receive (the pre-filled message in a chat bubble), says
 * that on the real site it goes straight to the agency's WhatsApp, and still offers to open it.
 * With a real number (site.ts), the button opens the chat directly.
 */
import { useId, useState } from "react";
import { TODO, WHATSAPP_NUMBER, whatsappUrl } from "@/lib/demos/straitdrive/site";
import { useI18n } from "./I18n";
import { LogoMark } from "./Logo";

type Props = {
  message: string;
  label: string;
  disabled?: boolean;
  /** "light": on the dark contact block. */
  tone?: "accent" | "light";
  className?: string;
};

export function WhatsAppSend({ message, label, disabled = false, tone = "accent", className = "" }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const id = useId();
  const button =
    tone === "light" ? "bg-white text-sd-ink hover:bg-sd-cream" : disabled ? "pointer-events-none bg-sd-line text-sd-mute" : "bg-sd-accent text-white hover:opacity-90";
  const base = `sd-whatsapp flex min-h-12 items-center justify-center rounded-xl px-6 font-semibold transition-opacity ${button}`;

  // A real agency number: straight to the chat
  if (WHATSAPP_NUMBER !== TODO)
    return (
      <a href={disabled ? undefined : whatsappUrl(message)} target="_blank" rel="noopener noreferrer" aria-disabled={disabled} className={`${base} ${className}`}>
        {label} ↗︎
      </a>
    );

  const time = new Date().toLocaleTimeString(t.locale, { hour: "2-digit", minute: "2-digit" });
  return (
    <div className={className}>
      <button type="button" disabled={disabled} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className={`${base} w-full disabled:cursor-not-allowed`}>
        {label}
      </button>
      {open && !disabled && (
        <div id={id} className="mt-3 overflow-hidden rounded-2xl border border-sd-line bg-white text-sd-ink shadow-[0_10px_30px_rgba(31,26,36,.08)]">
          <div className="flex items-center gap-3 bg-[#075E54] px-4 py-2.5 text-white">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-white text-sd-ink">
              <LogoMark size={24} />
            </span>
            <span className="leading-tight">
              <b className="block text-sm">StraitDrive</b>
              <small className="text-xs text-white/75">{t.wa.agency}</small>
            </span>
          </div>
          <div className="bg-[#ECE5DD] px-3 py-4">
            <p className="m-0 ml-auto w-fit max-w-[92%] rounded-xl rounded-tr-sm bg-[#DCF8C6] px-3 py-2 text-sm leading-snug whitespace-pre-line shadow-sm">
              {message}
              <small className="mt-1 block text-right text-[11px] text-[#5f7a63]">{time} ✓✓</small>
            </p>
          </div>
          <div className="px-4 py-3">
            <p className="m-0 text-sm text-sd-mute">{t.wa.explain}</p>
            <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-sd-accent-ink underline underline-offset-4">
              {t.wa.open} ↗︎
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
