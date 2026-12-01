import { site } from "@/data/site";

/** WhatsApp chat link, optionally with a pre-filled message. */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** "+212 6 08 14 37 88" */
export const whatsappDisplay = () => {
  const n = site.whatsapp;
  return `+${n.slice(0, 3)} ${n.slice(3, 4)} ${n.slice(4, 6)} ${n.slice(6, 8)} ${n.slice(8, 10)} ${n.slice(10)}`;
};
