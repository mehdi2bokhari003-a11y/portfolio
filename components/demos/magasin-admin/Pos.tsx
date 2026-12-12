"use client";
/**
 * Shop till: the sales made in the shop take the pieces out of the stock too. Pick a piece, its colour
 * and size, adjust the price if needed, cash or card, validate: a "Vente boutique" order, delivered.
 */
import { useState } from "react";
import { type ColorId, stockKey } from "@/lib/demos/magasin/catalog";
import { type AdminProduct, type Order, type OrderLine, takeOut, uid } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Button, Card, colorHex, colorName, dh, Empty, Field, frontOf, Input, Modal, PageHeader, Swatch, Thumb } from "./ui";

export function Pos() {
  const { data, update, me, go } = useAdmin();
  const [q, setQ] = useState("");
  const [pick, setPick] = useState<AdminProduct | null>(null);
  const [ticket, setTicket] = useState<OrderLine[]>([]);
  const [pay, setPay] = useState<"especes" | "carte">("especes");
  const [client, setClient] = useState({ name: "", phone: "" });
  const [done, setDone] = useState<Order | null>(null);
  const list = data.products.filter((p) => !q || `${p.name} ${p.brand ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const total = ticket.reduce((s, l) => s + (l.unit ?? 0) * l.qty, 0);
  const missing = ticket.some((l) => l.unit === null);

  const validate = () => {
    let order: Order | null = null;
    update((d) => {
      const o: Order = {
        id: uid(),
        number: d.nextOrder++,
        at: new Date().toISOString(),
        channel: "boutique",
        status: "livree",
        customer: { name: client.name.trim(), phone: client.phone.trim(), city: "tanger", address: "En boutique" },
        lines: ticket,
        shipping: 0,
        discount: 0,
        payment: pay,
        stockOut: false,
        note: me.name,
      };
      takeOut(d, o, me.name);
      d.orders.unshift(o);
      order = o;
    }, "Vente enregistrée");
    setDone(order);
    setTicket([]);
    setClient({ name: "", phone: "" });
  };

  return (
    <>
      <PageHeader title="Caisse" sub="Ventes en boutique : le stock est mis à jour, la vente compte dans le chiffre." />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une pièce" aria-label="Chercher une pièce" className="mb-3 min-h-11 w-full rounded-lg border border-ad-line bg-white px-3 text-[14px]" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {list.map((p) => (
              <button key={p.slug} type="button" onClick={() => setPick(p)} className="flex items-center gap-2 rounded-xl border border-ad-line bg-white p-2 text-left hover:border-ad-ink">
                <Thumb src={frontOf(p.photos, p.colors[0])} />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium">{p.name}</span>
                  <span className="block text-[11px] text-ad-mute">{p.price === null ? "Prix à saisir" : dh(p.salePct ? Math.round(p.price * (1 - p.salePct / 100)) : p.price)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <Card title="Ticket" className="lg:sticky lg:top-6 lg:self-start">
          {ticket.length === 0 ? (
            <Empty>Touchez une pièce pour l&apos;ajouter.</Empty>
          ) : (
            <ul className="m-0 grid list-none gap-2 p-0">
              {ticket.map((l, i) => (
                <li key={i} className="flex items-center gap-2 rounded-lg bg-ad-bg p-2">
                  <span className="min-w-0 flex-1 text-[13px]">
                    <span className="block truncate">{l.label}</span>
                    <span className="block text-xs text-ad-mute">
                      {l.size} · ×{l.qty}
                    </span>
                  </span>
                  <label className="text-[11px] text-ad-mute">
                    <span className="sr-only">Prix unitaire de {l.label}</span>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={l.unit ?? ""}
                      placeholder="Prix"
                      onChange={(e) => setTicket((t) => t.map((x, j) => (j === i ? { ...x, unit: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) } : x)))}
                      className={`h-9 w-20 rounded-lg border px-2 text-right text-[13px] text-ad-ink ${l.unit === null ? "border-ad-warn" : "border-ad-line"}`}
                    />
                  </label>
                  <button type="button" aria-label={`Retirer ${l.label}`} onClick={() => setTicket((t) => t.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-full hover:bg-white">
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 grid gap-3 border-t border-ad-line pt-4">
            <div className="grid grid-cols-2 gap-2">
              {(["especes", "carte"] as const).map((m) => (
                <button key={m} type="button" aria-pressed={pay === m} onClick={() => setPay(m)} className={`min-h-11 rounded-lg border text-[13px] ${pay === m ? "border-ad-ink bg-ad-ink text-white" : "border-ad-line"}`}>
                  {m === "especes" ? "Espèces" : "Carte"}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Client (facultatif)">
                <Input value={client.name} onChange={(e) => setClient((c) => ({ ...c, name: e.target.value }))} />
              </Field>
              <Field label="Téléphone">
                <Input type="tel" value={client.phone} onChange={(e) => setClient((c) => ({ ...c, phone: e.target.value }))} />
              </Field>
            </div>
            <p className="m-0 flex justify-between text-lg font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{dh(total)}</span>
            </p>
            {missing && <p className="m-0 text-xs text-ad-warn">! Saisissez le prix des pièces « sur demande ».</p>}
            <Button onClick={validate} disabled={!ticket.length || missing} className="min-h-12">
              Encaisser {ticket.length ? dh(total) : ""}
            </Button>
          </div>
        </Card>
      </div>

      {pick && (
        <PickVariant
          p={pick}
          onClose={() => setPick(null)}
          onAdd={(l) => {
            setTicket((t) => [...t, l]);
            setPick(null);
          }}
        />
      )}
      <Modal
        open={!!done}
        onClose={() => setDone(null)}
        title="Vente enregistrée"
        footer={
          <>
            <Button kind="ghost" onClick={() => done && go(`commandes/${done.id}`)}>
              Voir la vente
            </Button>
            <Button onClick={() => setDone(null)}>Nouvelle vente</Button>
          </>
        }
      >
        {done && (
          <p className="m-0 text-[13px]">
            Vente n° {done.number} · {dh(done.lines.reduce((s, l) => s + (l.unit ?? 0) * l.qty, 0))} · {done.payment === "carte" ? "carte" : "espèces"}. Le stock a été mis à jour.
          </p>
        )}
      </Modal>
    </>
  );
}

function PickVariant({ p, onClose, onAdd }: { p: AdminProduct; onClose: () => void; onAdd: (l: OrderLine) => void }) {
  const { data } = useAdmin();
  const [color, setColor] = useState<string>(p.colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const unit = p.price === null ? null : p.salePct ? Math.round(p.price * (1 - p.salePct / 100)) : p.price;
  const left = (s: string) => data.stock[stockKey(p.slug, color, s)];
  return (
    <Modal
      open
      onClose={onClose}
      title={p.name}
      footer={
        <Button
          disabled={!size}
          onClick={() => size && onAdd({ slug: p.slug, color, size, qty, unit, label: p.colorInName ? `${p.name} ${colorName(color, data.colors).toLowerCase()}` : p.name })}
        >
          Ajouter au ticket
        </Button>
      }
    >
      <div className="grid gap-4">
        <div>
          <p className="m-0 mb-2 text-xs font-medium text-ad-mute">Couleur</p>
          <div className="flex flex-wrap gap-1.5">
            {p.colors.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} onClick={() => (setColor(c as ColorId), setSize(null))} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs ${color === c ? "border-ad-ink bg-ad-ink text-white" : "border-ad-line"}`}>
                <Swatch hex={colorHex(c, data.colors)} /> {colorName(c, data.colors)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="m-0 mb-2 text-xs font-medium text-ad-mute">Taille</p>
          <div className="flex flex-wrap gap-2">
            {p.sizes.map((s) => {
              const n = left(s);
              return (
                <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`min-h-12 min-w-14 rounded-lg border px-2 text-[13px] ${size === s ? "border-ad-ink bg-ad-ink text-white" : n === 0 ? "border-ad-line text-ad-mute line-through" : "border-ad-line"}`}>
                  {s}
                  <span className="block text-[10px] opacity-70">{n === undefined ? "–" : `${n} en stock`}</span>
                </button>
              );
            })}
          </div>
          {size && left(size) === 0 && <p className="m-0 mt-2 text-xs text-ad-warn">! Cette taille est à 0 en stock : vérifiez le stock après la vente.</p>}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-ad-mute">Quantité</span>
          <Button kind="soft" small onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Moins">
            −
          </Button>
          <span className="w-6 text-center tabular-nums">{qty}</span>
          <Button kind="soft" small onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Plus">
            +
          </Button>
        </div>
      </div>
    </Modal>
  );
}
