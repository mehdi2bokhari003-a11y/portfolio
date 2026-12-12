"use client";
/** Small building blocks of the admin: buttons, fields, cards, badges, modal, page header, money. */
import { useEffect, useRef } from "react";
import { COLORS, type ColorId, type Photo } from "@/lib/demos/magasin/catalog";
import type { OrderStatus } from "@/lib/demos/magasin/store";

export const dh = (v: number) => `${v.toLocaleString("fr-FR")} DH`;
export const money = (v: number | null) => (v === null ? "Sur demande" : dh(v));
export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
export const dateOnly = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

/** URL of a product photo (base name in public/, or a data: URL added in the admin). */
export const photoUrl = (f: string | undefined) => (!f ? "" : f.startsWith("data:") || f.startsWith("/") ? f : `/demos/magasin/products/${f}-600.webp`);
export const frontOf = (photos: Partial<Record<string, Photo>>, color: string) => photoUrl(photos[color]?.front);
export const colorName = (c: string, colors: Record<string, { fr: string }> = COLORS) => colors[c]?.fr ?? c;
export const colorHex = (c: string, colors: Record<string, { hex: string }> = COLORS) => colors[c as ColorId]?.hex ?? "#ccc";

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "ghost" | "danger" | "soft"; small?: boolean };
export function Button({ kind = "primary", small, className = "", ...rest }: BtnProps) {
  const k = {
    primary: "bg-ad-ink text-white hover:bg-[#333]",
    ghost: "border border-ad-line bg-white hover:border-ad-ink",
    danger: "border border-[#e7c3c0] bg-white text-ad-bad hover:border-ad-bad",
    soft: "bg-ad-soft hover:bg-[#e2e2df]",
  }[kind];
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-40 ${small ? "min-h-9 px-3 text-xs" : "min-h-11 px-4 text-[13px]"} ${k} ${className}`}
    />
  );
}

export function Card({ title, action, children, className = "", pad = true }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`min-w-0 rounded-xl border border-ad-line bg-ad-card ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-ad-line px-4 py-3">
          {title && <h2 className="m-0 text-[13px] font-semibold">{title}</h2>}
          {action}
        </header>
      )}
      <div className={pad ? "p-4" : undefined}>{children}</div>
    </section>
  );
}

export function PageHeader({ title, sub, action }: { title: string; sub?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="m-0 font-ad-display text-[26px] leading-none tracking-[-0.02em] uppercase md:text-[32px]">{title}</h1>
        {sub && <p className="m-0 mt-1.5 text-[13px] text-ad-mute">{sub}</p>}
      </div>
      {action && <div className="flex flex-wrap gap-2">{action}</div>}
    </div>
  );
}

const fieldCls = "mt-1 block min-h-11 w-full rounded-lg border border-ad-line bg-white px-3 text-[14px] outline-none focus:border-ad-ink";
export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium text-ad-mute">
      {label}
      {children}
      {hint && <span className="mt-1 block font-normal">{hint}</span>}
    </label>
  );
}
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldCls} ${props.className ?? ""}`} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldCls} py-2 ${props.className ?? ""}`} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${fieldCls} ${props.className ?? ""}`} />;
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-11 items-center gap-3 text-left text-[13px]">
      <span className={`relative h-6 w-10 rounded-full transition-colors ${on ? "bg-ad-ink" : "bg-[#cfcfcb]"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${on ? "left-[18px]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

export const STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  nouvelle: { label: "Nouvelle", cls: "bg-[#e8eefb] text-ad-info" },
  confirmee: { label: "Confirmée", cls: "bg-[#fff1dc] text-ad-warn" },
  expediee: { label: "Expédiée", cls: "bg-[#efe7fb] text-[#5b2ea6]" },
  livree: { label: "Livrée", cls: "bg-[#e3f3e8] text-ad-good" },
  annulee: { label: "Annulée", cls: "bg-ad-soft text-ad-mute line-through" },
};
export function Badge({ children, cls = "bg-ad-soft text-ad-ink" }: { children: React.ReactNode; cls?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${cls}`}>{children}</span>;
}
export const StatusBadge = ({ s }: { s: OrderStatus }) => <Badge cls={STATUS[s].cls}>{STATUS[s].label}</Badge>;

/** Stock level: text + icon, never colour alone. */
export function StockBadge({ n, low }: { n: number | null; low: number }) {
  if (n === null) return <Badge>Non suivi</Badge>;
  if (n === 0) return <Badge cls="bg-[#fbe5e3] text-ad-bad">✕ Épuisé</Badge>;
  if (n <= low) return <Badge cls="bg-[#fff1dc] text-ad-warn">! {n} restant{n > 1 ? "s" : ""}</Badge>;
  return <Badge cls="bg-[#e3f3e8] text-ad-good">✓ {n}</Badge>;
}

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={`m-auto max-h-[92dvh] w-[calc(100%-24px)] rounded-2xl bg-white p-0 text-ad-ink backdrop:bg-black/40 ${wide ? "max-w-[760px]" : "max-w-[520px]"}`}
    >
      {open && (
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-center justify-between border-b border-ad-line px-5 py-3">
            <h2 className="m-0 text-base font-semibold">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-10 place-items-center rounded-full hover:bg-ad-soft">
              ✕
            </button>
          </header>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-ad-line px-5 py-3">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="m-0 rounded-xl border border-dashed border-ad-line px-4 py-10 text-center text-[13px] text-ad-mute">{children}</p>;
}

export function Thumb({ src, size = 44 }: { src: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden rounded-lg bg-ad-soft" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="size-full object-contain p-0.5" />}
    </span>
  );
}

export const Swatch = ({ hex }: { hex: string }) => <span aria-hidden="true" className="inline-block size-3 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.18)]" style={{ background: hex }} />;

/** Segmented tabs (filters). */
export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; count?: number }[] }) {
  return (
    <div className="ad-scroll -mx-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          onClick={() => onChange(it.id)}
          className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-medium ${value === it.id ? "bg-ad-ink text-white" : "border border-ad-line bg-white"}`}
        >
          {it.label}
          {it.count !== undefined && <span className={value === it.id ? "text-white/70" : "text-ad-mute"}>{it.count}</span>}
        </button>
      ))}
    </div>
  );
}
