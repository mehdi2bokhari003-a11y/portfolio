"use client";
/** Customers, from the orders (grouped by phone number): city, orders, spent (owner), last order. */
import { useState } from "react";
import { CITY_LABEL } from "@/lib/demos/magasin/catalog";
import { counted, type Order, orderTotal } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Badge, Card, dateOnly, dateTime, dh, Empty, PageHeader, StatusBadge } from "./ui";

type Customer = { key: string; name: string; phone: string; city: string; orders: Order[]; spent: number; last: string };

function customers(orders: Order[]): Customer[] {
  const map = new Map<string, Customer>();
  for (const o of orders) {
    const key = o.customer.phone.replace(/[^0-9]/g, "");
    if (!key) continue;
    const c = map.get(key) ?? { key, name: o.customer.name, phone: o.customer.phone, city: CITY_LABEL[o.customer.city], orders: [], spent: 0, last: o.at };
    c.orders.push(o);
    if (counted(o)) c.spent += orderTotal(o);
    if (o.at > c.last) c.last = o.at;
    map.set(key, c);
  }
  return [...map.values()].sort((a, b) => b.last.localeCompare(a.last));
}

export function Customers({ phone }: { phone: string }) {
  const { data, owner, go } = useAdmin();
  const [q, setQ] = useState("");
  const all = customers(data.orders);
  const open = phone ? all.find((c) => c.key === phone.replace(/[^0-9]/g, "")) : null;

  if (open)
    return (
      <>
        <button type="button" onClick={() => go("clients")} className="mb-3 min-h-9 text-[13px] text-ad-mute">
          ← Clients
        </button>
        <PageHeader
          title={open.name}
          sub={`${open.phone} · ${open.city}`}
          action={
            <a href={`https://wa.me/${open.key.replace(/^0/, "212")}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg bg-[#1f8f4e] px-4 text-[13px] font-medium text-white no-underline">
              WhatsApp
            </a>
          }
        />
        <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-ad-line bg-white p-4">
            <p className="m-0 text-xs text-ad-mute">Commandes</p>
            <p className="m-0 mt-1 font-ad-display text-2xl">{open.orders.length}</p>
          </div>
          {owner && (
            <div className="rounded-xl border border-ad-line bg-white p-4">
              <p className="m-0 text-xs text-ad-mute">Dépensé</p>
              <p className="m-0 mt-1 font-ad-display text-2xl">{dh(open.spent)}</p>
            </div>
          )}
          <div className="rounded-xl border border-ad-line bg-white p-4">
            <p className="m-0 text-xs text-ad-mute">Dernière commande</p>
            <p className="m-0 mt-1 text-[15px] font-medium">{dateOnly(open.last)}</p>
          </div>
        </div>
        <Card title="Historique" pad={false}>
          <ul className="m-0 list-none divide-y divide-ad-line p-0">
            {open.orders.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => go(`commandes/${o.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[13px] hover:bg-ad-bg">
                  <span className="w-16 text-ad-mute">n° {o.number}</span>
                  <span className="min-w-0 flex-1 truncate">{o.lines.map((l) => l.label).join(", ")}</span>
                  <span className="hidden text-xs text-ad-mute sm:block">{dateTime(o.at)}</span>
                  <StatusBadge s={o.status} />
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </>
    );

  const list = all.filter((c) => !q || `${c.name} ${c.phone} ${c.city}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Clients" sub="Créés automatiquement à partir des commandes (un client = un numéro de téléphone)." />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher : nom, téléphone, ville" aria-label="Chercher un client" className="mb-3 min-h-10 w-full rounded-lg border border-ad-line bg-white px-3 text-[13px] md:w-80" />
      {list.length === 0 ? (
        <Empty>Aucun client pour l&apos;instant.</Empty>
      ) : (
        <Card pad={false}>
          <ul className="m-0 list-none divide-y divide-ad-line p-0">
            {list.map((c) => (
              <li key={c.key}>
                <button type="button" onClick={() => go(`clients/${encodeURIComponent(c.phone)}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ad-bg">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ad-soft text-xs font-semibold">{c.name.slice(0, 1).toUpperCase() || "?"}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{c.name || "Sans nom"}</span>
                    <span className="block text-xs text-ad-mute">
                      {c.phone} · {c.city}
                    </span>
                  </span>
                  {c.orders.length > 1 && <Badge cls="bg-[#e3f3e8] text-ad-good">Fidèle</Badge>}
                  <span className="text-right text-xs text-ad-mute">
                    {c.orders.length} cmd
                    {owner && <span className="block text-ad-ink">{dh(c.spent)}</span>}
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
