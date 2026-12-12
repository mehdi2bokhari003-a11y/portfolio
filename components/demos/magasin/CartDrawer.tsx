"use client";
/**
 * Bag drawer (native modal <dialog>: focus stays inside, Escape closes).
 * 1. Bag: pieces, colour, size, quantity, subtotal ("Prix sur demande" lines are confirmed on WhatsApp).
 * 2. Delivery: cash on delivery only; name, phone, city, address, promo code → opens WhatsApp,
 *    pre-filled, to the shop's number, and records the order for the admin (store.ts: this browser
 *    in the demo, a real database later).
 * 3. Confirmation.
 */
import { useEffect, useRef, useState } from "react";
import { CITIES, CITY_LABEL, type City, COLORS, displayName, priceOf, productBySlug, shippingFee } from "@/lib/demos/magasin/catalog";
import { MAX_QTY, subtotal } from "@/lib/demos/magasin/cart";
import { whatsappUrl } from "@/lib/demos/magasin/shop";
import { findPromo, load, type Promo, promoDiscount, update, uid } from "@/lib/demos/magasin/store";
import { formatDH, formatPrice } from "@/lib/demos/magasin/url";
import { ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

type Step = "cart" | "checkout" | "done";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lines, setQty, clear } = useShop();
  const dialog = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>("cart");
  const [city, setCity] = useState<City>("tanger");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<Promo | null>(null);
  const [promoMsg, setPromoMsg] = useState("");

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const { sum: gross, complete } = subtotal(lines);
  const discount = promo ? promoDiscount(load(), promo, lines.map((l) => ({ slug: l.slug, qty: l.qty, unit: priceOf(productBySlug(l.slug)!) }))) : 0;
  const sum = Math.max(0, gross - discount);
  const ship = shippingFee(city);
  const applyCode = () => {
    const p = findPromo(load(), code);
    setPromo(p);
    setPromoMsg(p ? t.checkout.promoOk(p.code, p.pct) : t.checkout.promoBad);
  };
  const subText = complete ? formatDH(gross) : gross > 0 ? t.cart.partial(formatDH(gross)) : t.cart.onRequest;
  const shipText = ship === null ? t.cart.toConfirm : ship === 0 ? t.cart.free : formatDH(ship);
  const totalText = (withShip: boolean) => (!complete || (withShip && ship === null) ? t.cart.onRequest : formatDH(sum + (withShip ? (ship ?? 0) : 0)));

  const close = () => {
    onClose();
    if (step === "done") setStep("cart");
  };

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const errs: Record<string, string> = {};
    for (const k of ["name", "phone", "address"]) if (!v(k)) errs[k] = t.checkout.required;
    if (v("phone") && !/^\+?[0-9 ()-]{8,}$/.test(v("phone"))) errs.phone = t.checkout.phoneInvalid;
    setErrors(errs);
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    const list = lines
      .map((l) => {
        const p = productBySlug(l.slug)!;
        const price = priceOf(p);
        return `• ${l.qty} × ${displayName(p, l.color)} — ${COLORS[l.color].fr}, taille ${l.size} — ${price === null ? "prix sur demande" : formatDH(price * l.qty)}`;
      })
      .join("\n");
    // Recorded for the admin ("Commandes"), then sent by the customer on WhatsApp
    let number = 0;
    try {
      update((d) => {
        number = d.nextOrder++;
        d.orders.unshift({
          id: uid(),
          number,
          at: new Date().toISOString(),
          channel: "site",
          status: "nouvelle",
          customer: { name: v("name"), phone: v("phone"), city, address: v("address") },
          lines: lines.map((l) => {
            const p = productBySlug(l.slug)!;
            return { slug: l.slug, color: l.color, size: l.size, qty: l.qty, unit: priceOf(p), label: displayName(p, l.color) };
          }),
          shipping: ship,
          discount,
          code: promo?.code,
          stockOut: false,
        });
      });
    } catch {}
    const text = t.checkout.message({
      number,
      promo: promo && discount > 0 ? `\n${t.checkout.discount} (${promo.code}) : −${formatDH(discount)}` : "",
      lines: list,
      sub: subText,
      ship: shipText,
      total: totalText(true),
      name: v("name"),
      phone: v("phone"),
      city: CITY_LABEL[city],
      address: v("address"),
    });
    window.open(whatsappUrl(text), "_blank", "noopener,noreferrer");
    clear();
    setStep("done");
  };

  const field = "mt-1 min-h-11 w-full rounded-md border border-[#CFCFCB] bg-white px-3 text-base text-br-ink";

  return (
    <dialog
      ref={dialog}
      aria-labelledby="br-cart-title"
      onClose={close}
      className="z-40 m-0 ml-auto h-dvh max-h-none w-full max-w-[440px] bg-br-bg p-0 pb-8 text-br-ink backdrop:bg-black/35"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-br-line px-5 py-2">
          <h2 id="br-cart-title" className="m-0 font-br-logo text-2xl font-normal tracking-[-0.02em] uppercase">
            {step === "checkout" ? t.checkout.title : step === "done" ? t.checkout.doneTitle : t.cart.title}
          </h2>
          <button type="button" onClick={close} aria-label={t.cart.close} className="grid size-11 place-items-center rounded-full hover:bg-br-card">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="1.8" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {step === "done" ? (
          <div className="flex flex-1 flex-col justify-center gap-5 px-6 text-center">
            <p className="m-0 font-br-serif text-5xl">✓</p>
            <p className="m-0 text-br-mute">{t.checkout.doneText}</p>
            <button type="button" onClick={close} className="mx-auto min-h-12 rounded-full bg-br-ink px-6 font-medium text-br-bg">
              {t.checkout.again}
            </button>
          </div>
        ) : lines.length === 0 ? (
          <p className="m-0 flex-1 px-5 py-10 text-center text-br-mute">{t.cart.empty}</p>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {step === "cart" ? (
                <ul className="m-0 grid list-none gap-3 p-0">
                  {lines.map((l) => {
                    const p = productBySlug(l.slug)!;
                    const name = displayName(p, l.color);
                    const price = priceOf(p);
                    const key = { slug: l.slug, color: l.color, size: l.size };
                    return (
                      <li key={`${l.slug}-${l.color}-${l.size}`} className="flex gap-3 rounded-md bg-white p-3 shadow-[0_10px_24px_rgba(0,0,0,.05)]">
                        <div className="w-16 shrink-0 rounded bg-br-card p-1.5">
                          <ProductImage slug={p.slug} color={l.color} label={name} sizes="64px" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="m-0 text-[13px]">{name}</p>
                          <p className="m-0 mt-0.5 text-xs text-br-mute">
                            {COLORS[l.color].fr} · {t.cart.size} {l.size}
                          </p>
                          <div className="mt-1 flex items-center justify-between">
                            <div className="flex items-center" role="group" aria-label={`${t.cart.qty} — ${name}`}>
                              <button type="button" onClick={() => setQty(key, l.qty - 1)} aria-label={t.cart.less} className="grid size-11 place-items-center rounded-full text-lg hover:bg-br-card">
                                −
                              </button>
                              <span className="w-6 text-center tabular-nums" aria-live="polite">
                                {l.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQty(key, l.qty + 1)}
                                disabled={l.qty >= MAX_QTY}
                                aria-label={t.cart.more}
                                className="grid size-11 place-items-center rounded-full text-lg hover:bg-br-card disabled:opacity-30"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-right text-[13px] tabular-nums">{price === null ? formatPrice(null) : formatDH(price * l.qty)}</span>
                          </div>
                          <button type="button" onClick={() => setQty(key, 0)} className="inline-flex min-h-11 items-center text-xs text-br-mute underline underline-offset-2">
                            {t.cart.remove}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <form id="br-checkout" noValidate onSubmit={send} className="grid gap-3">
                  <p className="m-0 rounded-md bg-br-card p-3 text-[13px]">{t.checkout.payment}</p>
                  <fieldset className="m-0 grid gap-3 border-0 p-0">
                    {(["name", "phone"] as const).map((k) => (
                      <label key={k} className="text-[13px] text-br-mute">
                        {t.checkout[k]}
                        <input
                          name={k}
                          type={k === "phone" ? "tel" : "text"}
                          autoComplete={k === "phone" ? "tel" : "name"}
                          aria-invalid={!!errors[k]}
                          aria-describedby={errors[k] ? `br-err-${k}` : undefined}
                          className={field}
                        />
                        {errors[k] && (
                          <span id={`br-err-${k}`} className="mt-1 block text-xs text-[#B3261E]">
                            {errors[k]}
                          </span>
                        )}
                      </label>
                    ))}
                    <label className="text-[13px] text-br-mute">
                      {t.checkout.city}
                      <select value={city} onChange={(e) => setCity(e.target.value as City)} className={field}>
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {CITY_LABEL[c]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-[13px] text-br-mute">
                      {t.checkout.address}
                      <textarea name="address" rows={2} aria-invalid={!!errors.address} aria-describedby={errors.address ? "br-err-address" : undefined} className={`${field} py-2`} />
                      {errors.address && (
                        <span id="br-err-address" className="mt-1 block text-xs text-[#B3261E]">
                          {errors.address}
                        </span>
                      )}
                    </label>
                  </fieldset>
                  <div>
                    <label htmlFor="br-promo" className="text-[13px] text-br-mute">
                      {t.checkout.promo}
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        id="br-promo"
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            applyCode();
                          }
                        }}
                        autoComplete="off"
                        className={`${field} mt-0 uppercase`}
                      />
                      <button type="button" onClick={applyCode} className="min-h-11 shrink-0 rounded-md border border-br-ink px-4 text-[13px]">
                        {t.checkout.promoApply}
                      </button>
                    </div>
                    {promoMsg && (
                      <p className={`m-0 mt-1 text-xs ${promo ? "text-[#1E7B3A]" : "text-[#B3261E]"}`} aria-live="polite">
                        {promoMsg}
                      </p>
                    )}
                  </div>
                  <p className="m-0 text-xs text-br-mute">{t.checkout.note}</p>
                </form>
              )}
            </div>

            <div className="border-t border-br-line px-5 py-4">
              <dl className="m-0 grid gap-1 text-[13px]">
                <div className="flex justify-between">
                  <dt>{t.cart.subtotal}</dt>
                  <dd className="m-0 text-right tabular-nums">{subText}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#1E7B3A]">
                    <dt>
                      {t.checkout.discount} · {promo?.code}
                    </dt>
                    <dd className="m-0 tabular-nums">−{formatDH(discount)}</dd>
                  </div>
                )}
                {step === "checkout" && (
                  <div className="flex justify-between">
                    <dt>
                      {t.cart.delivery} · {CITY_LABEL[city]}
                    </dt>
                    <dd className="m-0 tabular-nums">{shipText}</dd>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold">
                  <dt>{t.cart.total}</dt>
                  <dd className="m-0 text-right tabular-nums">{totalText(step === "checkout")}</dd>
                </div>
              </dl>
              {step === "cart" ? (
                <button type="button" onClick={() => setStep("checkout")} className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full bg-br-ink font-medium text-br-bg">
                  {t.cart.checkout}
                </button>
              ) : (
                <div className="mt-3 grid gap-2">
                  <button type="submit" form="br-checkout" className="flex min-h-12 w-full items-center justify-center rounded-full bg-br-ink font-medium text-br-bg disabled:opacity-40">
                    {t.checkout.send}
                  </button>
                  <button type="button" onClick={() => setStep("cart")} className="min-h-11 text-[13px] underline underline-offset-2">
                    {t.cart.back}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
