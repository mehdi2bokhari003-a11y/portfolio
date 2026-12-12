"use client";
/** Dashboard: figures of the day / week (turnover for the owner only), orders to handle, low stock, most viewed. */
import { useState } from "react";
import { stockKey } from "@/lib/demos/magasin/catalog";
import { counted, orderTotal } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Badge, Card, colorName, dateTime, dh, Empty, frontOf, PageHeader, StatusBadge, StockBadge, Thumb } from "./ui";

const DAY = 86_400_000;

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl border border-ad-line bg-white p-4">
      <p className="m-0 text-xs text-ad-mute">{label}</p>
      <p className="m-0 mt-1 font-ad-display text-[28px] leading-none tracking-[-0.02em]">{value}</p>
      {note && <p className="m-0 mt-1.5 text-[11px] text-ad-mute">{note}</p>}
    </div>
  );
}

export function Dashboard() {
  const { data, owner, me, go } = useAdmin();
  // Time of opening the dashboard (stable during re-renders)
  const [now] = useState(() => Date.now());
  const since = (ms: number) => data.orders.filter((o) => now - new Date(o.at).getTime() < ms);
  const today = data.orders.filter((o) => new Date(o.at).toDateString() === new Date().toDateString());
  const week = since(7 * DAY).filter(counted);
  const weekSum = week.reduce((s, o) => s + orderTotal(o), 0);
  const toHandle = data.orders.filter((o) => o.status === "nouvelle" || o.status === "confirmee");
  const low = data.products
    .filter((p) => !p.hidden)
    .flatMap((p) => p.colors.flatMap((c) => p.sizes.map((s) => ({ p, c, s, n: data.stock[stockKey(p.slug, c, s)] }))))
    .filter((x) => typeof x.n === "number" && x.n <= data.settings.lowStock)
    .sort((a, b) => a.n - b.n);
  const viewed = data.products
    .filter((p) => !p.hidden)
    .map((p) => ({ p, v: data.views[p.slug] ?? 0 }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 5);

  return (
    <>
      <PageHeader title={`Bonjour ${me.name}`} sub={new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Commandes aujourd'hui" value={String(today.length)} note={`${toHandle.length} à traiter`} />
        {owner ? (
          <Stat label="Chiffre des 7 derniers jours" value={dh(weekSum)} note={`${week.length} commande${week.length > 1 ? "s" : ""} confirmée${week.length > 1 ? "s" : ""} ou plus`} />
        ) : (
          <Stat label="Commandes des 7 derniers jours" value={String(since(7 * DAY).length)} />
        )}
        {owner && <Stat label="Panier moyen (7 jours)" value={week.length ? dh(Math.round(weekSum / week.length)) : "—"} />}
        <Stat label="Tailles en stock bas" value={String(low.length)} note={`seuil : ${data.settings.lowStock} pièce${data.settings.lowStock > 1 ? "s" : ""} ou moins`} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card title="Commandes à traiter" action={<a href="#/commandes" className="text-xs text-ad-ink">Tout voir</a>} pad={false}>
          {toHandle.length === 0 ? (
            <div className="p-4">
              <Empty>Rien à traiter. Les commandes passées sur le site arrivent ici.</Empty>
            </div>
          ) : (
            <ul className="m-0 list-none divide-y divide-ad-line p-0">
              {toHandle.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <button type="button" onClick={() => go(`commandes/${o.id}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-ad-bg">
                    <span className="w-14 shrink-0 text-xs text-ad-mute">n° {o.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{o.customer.name || "Client en boutique"}</span>
                      <span className="block text-xs text-ad-mute">
                        {dateTime(o.at)} · {o.lines.reduce((s, l) => s + l.qty, 0)} pièce(s)
                      </span>
                    </span>
                    <StatusBadge s={o.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Stock bas" action={<a href="#/stock" className="text-xs text-ad-ink">Gérer le stock</a>} pad={false}>
          {low.length === 0 ? (
            <div className="p-4">
              <Empty>Aucune taille en stock bas.</Empty>
            </div>
          ) : (
            <ul className="m-0 max-h-[340px] list-none divide-y divide-ad-line overflow-y-auto p-0">
              {low.slice(0, 20).map((x) => (
                <li key={`${x.p.slug}-${x.c}-${x.s}`} className="flex items-center gap-3 px-4 py-2.5">
                  <Thumb src={frontOf(x.p.photos, x.c)} size={36} />
                  <span className="min-w-0 flex-1 text-[13px]">
                    <span className="block truncate">{x.p.name}</span>
                    <span className="block text-xs text-ad-mute">
                      {colorName(x.c, data.colors)} · taille {x.s}
                    </span>
                  </span>
                  <StockBadge n={x.n} low={data.settings.lowStock} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card title="Pièces les plus vues sur le site" className="mt-5" pad={false}>
        <ol className="m-0 list-none divide-y divide-ad-line p-0">
          {viewed.map(({ p, v }, i) => (
            <li key={p.slug} className="flex items-center gap-3 px-4 py-2.5">
              <span className="w-5 text-xs text-ad-mute">{i + 1}</span>
              <Thumb src={frontOf(p.photos, p.colors[0])} size={36} />
              <a href={`#/produits/${p.slug}`} className="min-w-0 flex-1 truncate text-[13px] text-ad-ink no-underline hover:underline">
                {p.name}
              </a>
              <Badge>
                {v} vue{v > 1 ? "s" : ""}
              </Badge>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
