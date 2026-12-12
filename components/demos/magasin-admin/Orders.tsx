"use client";
/**
 * Orders: list by status, then one order: pieces, customer, WhatsApp, status steps.
 * Confirming takes the pieces out of the stock (once); cancelling puts them back.
 */
import { useState } from "react";
import { CITY_LABEL } from "@/lib/demos/magasin/catalog";
import { type Order, ORDER_STATUSES, type OrderStatus, orderComplete, orderSubtotal, orderTotal, putBack, takeOut } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Badge, Button, Card, dateTime, dh, Empty, frontOf, money, PageHeader, STATUS, StatusBadge, Tabs, Thumb } from "./ui";

type Filter = "toutes" | OrderStatus;

export function Orders({ id }: { id: string }) {
  const { data } = useAdmin();
  const order = id ? data.orders.find((o) => o.id === id) : null;
  if (order) return <OrderDetail o={order} />;
  return <OrderList />;
}

function OrderList() {
  const { data, go } = useAdmin();
  const [f, setF] = useState<Filter>("toutes");
  const [q, setQ] = useState("");
  const list = data.orders.filter(
    (o) => (f === "toutes" || o.status === f) && (!q || `${o.number} ${o.customer.name} ${o.customer.phone}`.toLowerCase().includes(q.toLowerCase())),
  );
  return (
    <>
      <PageHeader title="Commandes" sub="Les commandes du site (envoyées aussi sur WhatsApp) et les ventes en boutique." />
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={f}
          onChange={setF}
          items={[{ id: "toutes" as Filter, label: "Toutes", count: data.orders.length }, ...ORDER_STATUSES.map((s) => ({ id: s as Filter, label: STATUS[s].label, count: data.orders.filter((o) => o.status === s).length }))]}
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Chercher : n°, nom, téléphone"
          aria-label="Chercher une commande"
          className="min-h-10 rounded-lg border border-ad-line bg-white px-3 text-[13px] md:w-72"
        />
      </div>
      {list.length === 0 ? (
        <Empty>Aucune commande{f !== "toutes" ? ` « ${STATUS[f as OrderStatus].label.toLowerCase()} »` : ""}.</Empty>
      ) : (
        <Card pad={false}>
          <ul className="m-0 list-none divide-y divide-ad-line p-0">
            {list.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => go(`commandes/${o.id}`)} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 text-left hover:bg-ad-bg md:grid-cols-[80px_1.4fr_1fr_120px_110px]">
                  <span className="text-xs text-ad-mute md:text-[13px] md:text-ad-ink">
                    n° {o.number} {o.example && <Badge>exemple</Badge>}
                  </span>
                  <span className="order-3 col-span-2 min-w-0 md:order-none md:col-span-1">
                    <span className="block truncate text-[13px] font-medium">{o.customer.name || "Client en boutique"}</span>
                    <span className="block text-xs text-ad-mute">
                      {o.channel === "boutique" ? "Boutique" : CITY_LABEL[o.customer.city]} · {o.lines.reduce((s, l) => s + l.qty, 0)} pièce(s)
                    </span>
                  </span>
                  <span className="hidden text-xs text-ad-mute md:block">{dateTime(o.at)}</span>
                  <span className="hidden text-right text-[13px] tabular-nums md:block">{orderComplete(o) ? dh(orderTotal(o)) : "Prix à confirmer"}</span>
                  <span className="justify-self-end">
                    <StatusBadge s={o.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  nouvelle: { to: "confirmee", label: "Confirmer la commande" },
  confirmee: { to: "expediee", label: "Marquer expédiée" },
  expediee: { to: "livree", label: "Marquer livrée (payée)" },
};

function OrderDetail({ o }: { o: Order }) {
  const { data, update, me, go } = useAdmin();
  const setStatus = (to: OrderStatus) =>
    update((d) => {
      const x = d.orders.find((y) => y.id === o.id)!;
      if (to === "annulee") putBack(d, x, me.name);
      else if (to !== "nouvelle") takeOut(d, x, me.name);
      else putBack(d, x, me.name);
      x.status = to;
    }, `Commande n° ${o.number} : ${STATUS[to].label.toLowerCase()}`);
  const next = NEXT[o.status];
  const phone = o.customer.phone.replace(/[^0-9]/g, "").replace(/^0/, "212");
  const waText = `Bonjour ${o.customer.name}, ici ${data.settings.name || "le magasin"} : votre commande n° ${o.number} est ${STATUS[o.status].label.toLowerCase()}. Merci !`;
  const sub = orderSubtotal(o);

  return (
    <>
      <button type="button" onClick={() => go("commandes")} className="mb-3 min-h-9 text-[13px] text-ad-mute">
        ← Commandes
      </button>
      <PageHeader
        title={`Commande n° ${o.number}`}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            {dateTime(o.at)} · {o.channel === "boutique" ? "Vente en boutique" : "Site"} <StatusBadge s={o.status} />
            {o.stockOut && <Badge>stock déduit</Badge>}
          </span>
        }
        action={
          <>
            {next && <Button onClick={() => setStatus(next.to)}>{next.label}</Button>}
            {o.status !== "annulee" && o.status !== "livree" && (
              <Button kind="danger" onClick={() => confirm("Annuler cette commande ? Les pièces reviennent en stock.") && setStatus("annulee")}>
                Annuler
              </Button>
            )}
            {o.status === "annulee" && (
              <Button kind="ghost" onClick={() => setStatus("nouvelle")}>
                Rouvrir
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card title="Pièces" pad={false}>
          <ul className="m-0 list-none divide-y divide-ad-line p-0">
            {o.lines.map((l, i) => {
              const p = data.products.find((x) => x.slug === l.slug);
              return (
                <li key={i} className="flex items-center gap-3 px-4 py-3">
                  <Thumb src={p ? frontOf(p.photos, l.color) : ""} />
                  <span className="min-w-0 flex-1 text-[13px]">
                    <span className="block truncate font-medium">{l.label}</span>
                    <span className="block text-xs text-ad-mute">
                      Taille {l.size} · {l.qty} × {money(l.unit)}
                    </span>
                  </span>
                  <span className="text-[13px] tabular-nums">{l.unit === null ? "—" : dh(l.unit * l.qty)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="m-0 grid gap-1 border-t border-ad-line px-4 py-3 text-[13px]">
            <div className="flex justify-between">
              <dt>Sous-total</dt>
              <dd className="m-0 tabular-nums">{dh(sub)}</dd>
            </div>
            {o.discount > 0 && (
              <div className="flex justify-between text-ad-good">
                <dt>Réduction {o.code && `(${o.code})`}</dt>
                <dd className="m-0 tabular-nums">−{dh(o.discount)}</dd>
              </div>
            )}
            {o.channel === "site" && (
              <div className="flex justify-between">
                <dt>Livraison</dt>
                <dd className="m-0 tabular-nums">{o.shipping === null ? "À confirmer" : o.shipping === 0 ? "Offerte" : dh(o.shipping)}</dd>
              </div>
            )}
            <div className="flex justify-between text-base font-semibold">
              <dt>Total</dt>
              <dd className="m-0 tabular-nums">{orderComplete(o) ? dh(orderTotal(o)) : "Prix à confirmer"}</dd>
            </div>
            {!orderComplete(o) && <p className="m-0 text-xs text-ad-mute">Certaines pièces sont « prix sur demande » : à confirmer avec le client.</p>}
          </dl>
        </Card>
        <div className="grid content-start gap-5">
          <Card title={o.channel === "boutique" ? "Paiement" : "Client"}>
            {o.channel === "boutique" ? (
              <p className="m-0 text-[13px]">{o.payment === "carte" ? "Carte bancaire" : "Espèces"} · encaissé par {o.note || "le magasin"}</p>
            ) : (
              <div className="grid gap-1 text-[13px]">
                <a href={`#/clients/${encodeURIComponent(o.customer.phone)}`} className="font-medium text-ad-ink">
                  {o.customer.name}
                </a>
                <a href={`tel:${o.customer.phone.replace(/[^0-9+]/g, "")}`} className="text-ad-ink">
                  {o.customer.phone}
                </a>
                <span>
                  {o.customer.address}, {CITY_LABEL[o.customer.city]}
                </span>
                <span className="text-xs text-ad-mute">Paiement à la livraison</span>
                <a
                  href={`https://wa.me/${phone}?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 items-center justify-center rounded-lg bg-[#1f8f4e] px-4 text-[13px] font-medium text-white no-underline"
                >
                  Écrire au client sur WhatsApp
                </a>
              </div>
            )}
          </Card>
          <Card title="Étapes">
            <ol className="m-0 grid list-none gap-2 p-0 text-[13px]">
              {(["nouvelle", "confirmee", "expediee", "livree"] as OrderStatus[]).map((s, i, all) => {
                const done = o.status !== "annulee" && all.indexOf(o.status) >= i;
                return (
                  <li key={s} className={`flex items-center gap-2 ${done ? "text-ad-ink" : "text-ad-mute"}`}>
                    <span aria-hidden="true" className={`grid size-5 place-items-center rounded-full text-[10px] ${done ? "bg-ad-ink text-white" : "bg-ad-soft"}`}>
                      {done ? "✓" : i + 1}
                    </span>
                    {STATUS[s].label}
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
