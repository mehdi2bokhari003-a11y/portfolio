"use client";
/**
 * Floating WhatsApp button (main way for clients to get in touch).
 * It fades out while a section that already has a WhatsApp button is on screen.
 */
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers/LangProvider";
import { ui } from "@/data/ui";
import { whatsappLink } from "@/lib/whatsapp";

export function WhatsAppIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.9 9.9 0 0 0 12.04 2Zm0 18.15h-.01a8.22 8.22 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.2 8.2 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.24-.64.8-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

/** Sections that already show their own WhatsApp button: the floating one steps aside there. */
const SECTIONS_WITH_WHATSAPP = ["top", "services", "contact"];

export function WhatsAppButton() {
  const t = ui[useLang()];
  const [hidden, setHidden] = useState(true); // hidden until we know (the page opens on the hero)

  useEffect(() => {
    const visible = new Set<string>();
    const targets = SECTIONS_WITH_WHATSAPP.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!targets.length) {
      // No such section on this page (e.g. legal pages): always shown
      const id = requestAnimationFrame(() => setHidden(false));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        setHidden(visible.size > 0);
      },
      { threshold: 0.12 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <a
      href={whatsappLink(t.whatsappHello)}
      target="_blank"
      rel="noopener noreferrer"
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      // Bottom / right respect the phone's safe areas (home indicator, rounded corners)
      className={`fixed right-[calc(1rem+env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-ink shadow-[0_10px_30px_rgba(0,0,0,.35)] transition-[opacity,transform] duration-300 hover:scale-105 md:right-[calc(1.5rem+env(safe-area-inset-right))] md:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] ${hidden ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"}`}
    >
      <WhatsAppIcon className="size-7" />
      {/* Real (hidden) text instead of aria-label: tools that read the page text show this, not the wa.me address */}
      <span className="sr-only">
        {t.chatWhatsapp} {t.newTab}
      </span>
    </a>
  );
}
