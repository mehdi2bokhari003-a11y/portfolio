"use client";
/**
 * Stock per piece × colour × size. Typing a number = adjustment (logged); "Arrivage" adds a delivery
 * for one colour in one go. History of the movements (arrivals, orders, shop sales, cancellations).
 */
import { useState } from "react";
import { type ColorId, stockKey } from "@/lib/demos/magasin/catalog";
import { type MovementReason, moveStock } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Badge, Button, Card, colorHex, colorName, dateTime, Empty, Field, frontOf, Modal, PageHeader, Select, Swatch, Tabs, Thumb } from "./ui";

const REASON: Record<MovementReason, string> = { arrivage: "Arrivage", commande: "Commande site", boutique: "Vente boutique", ajustement: "Ajustement", annulation: "Annulation" };

export function Stock() {
  const { data, update, me } = useAdmin();
  const [view, setView] = useState<"stock" | "bas" | "historique">("stock");
  const [q, setQ] = useState("");
  const [arrival, setArrival] = useState(false);
  const low = data.settings.lowStock;
  const products = data.products.filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));

  const setTo = (slug: string, color: string, size: string, value: string) => {
    const n = Math.max(0, Math.min(9999, Math.round(Number(value) || 0)));
    const cur = data.stock[stockKey(slug, color, size)] ?? 0;
    if (n === cur && data.stock[stockKey(slug, color, size)] !== undefined) return;
    update((d) => {
      if (d.stock[stockKey(slug, color, size)] === undefined) d.stock[stockKey(slug, color, size)] = 0;
      moveStock(d, { slug, color, size }, n - cur, "ajustement", me.name);
    }, "Stock mis à jour");
  };
  const lowCount = data.products.reduce((s, p) => s + p.colors.reduce((t, c) => t + p.sizes.filter((z) => (data.stock[stockKey(p.slug, c, z)] ?? Infinity) <= low).length, 0), 0);

  return (
    <>
      <PageHeader title="Stock" sub="Les tailles épuisées sont grisées sur le site ; « Plus que 2 » s'affiche quand il en reste peu." action={<Button onClick={() => setArrival(true)}>+ Arrivage</Button>} />
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs
          value={view}
          onChange={setView}
          items={[
            { id: "stock", label: "Tout le stock" },
            { id: "bas", label: "Stock bas", count: lowCount },
            { id: "historique", label: "Historique", count: data.movements.length },
          ]}
        />
        {view !== "historique" && <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une pièce" aria-label="Chercher une pièce" className="min-h-10 rounded-lg border border-ad-line bg-white px-3 text-[13px] md:w-64" />}
      </div>

      {view === "historique" ? (
        data.movements.length === 0 ? (
          <Empty>Aucun mouvement pour l&apos;instant.</Empty>
        ) : (
          <Card pad={false}>
            <ul className="m-0 list-none divide-y divide-ad-line p-0">
              {data.movements.slice(0, 200).map((m) => {
                const p = data.products.find((x) => x.slug === m.slug);
                return (
                  <li key={m.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                    <span className={`w-12 shrink-0 text-right font-semibold tabular-nums ${m.delta > 0 ? "text-ad-good" : "text-ad-bad"}`}>
                      {m.delta > 0 ? "+" : "−"}
                      {Math.abs(m.delta)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{p?.name ?? m.slug}</span>
                      <span className="block text-xs text-ad-mute">
                        {colorName(m.color, data.colors)} · {m.size} · {m.by}
                      </span>
                    </span>
                    <span className="hidden text-right text-xs text-ad-mute sm:block">{dateTime(m.at)}</span>
                    <Badge>{REASON[m.reason]}</Badge>
                  </li>
                );
              })}
            </ul>
          </Card>
        )
      ) : (
        <div className="grid gap-4">
          {products.map((p) => {
            const rows = p.colors.filter((c) => view === "stock" || p.sizes.some((z) => (data.stock[stockKey(p.slug, c, z)] ?? Infinity) <= low));
            if (!rows.length) return null;
            return (
              <Card key={p.slug} pad={false}>
                <div className="flex items-center gap-3 border-b border-ad-line px-4 py-3">
                  <Thumb src={frontOf(p.photos, p.colors[0])} size={36} />
                  <a href={`#/produits/${p.slug}`} className="min-w-0 flex-1 truncate text-[13px] font-medium text-ad-ink no-underline hover:underline">
                    {p.name}
                  </a>
                  {p.hidden && <Badge>masquée</Badge>}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[13px]">
                    <thead>
                      <tr className="text-xs text-ad-mute">
                        <th scope="col" className="px-4 py-2 text-left font-normal">
                          Couleur
                        </th>
                        {p.sizes.map((s) => (
                          <th key={s} scope="col" className="px-1 py-2 font-normal">
                            {s}
                          </th>
                        ))}
                        <th scope="col" className="px-4 py-2 text-right font-normal">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((c) => (
                        <tr key={c} className="border-t border-ad-line">
                          <th scope="row" className="px-4 py-2 text-left font-normal whitespace-nowrap">
                            <span className="flex items-center gap-2">
                              <Swatch hex={colorHex(c, data.colors)} />
                              {colorName(c, data.colors)}
                            </span>
                          </th>
                          {p.sizes.map((s) => {
                            const v = data.stock[stockKey(p.slug, c, s)];
                            const state = v === undefined ? "" : v === 0 ? "border-ad-bad bg-[#fbe5e3]" : v <= low ? "border-ad-warn bg-[#fff1dc]" : "";
                            return (
                              <td key={s} className="px-1 py-2 text-center">
                                <input
                                  key={`${v}`}
                                  type="number"
                                  min={0}
                                  inputMode="numeric"
                                  defaultValue={v ?? ""}
                                  placeholder="–"
                                  aria-label={`${p.name}, ${colorName(c, data.colors)}, taille ${s}${v === 0 ? ", épuisé" : v !== undefined && v <= low ? ", stock bas" : ""}`}
                                  onBlur={(e) => e.target.value !== "" && setTo(p.slug, c, s, e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                                  className={`h-10 w-14 rounded-lg border text-center tabular-nums ${state || "border-ad-line"}`}
                                />
                              </td>
                            );
                          })}
                          <td className="px-4 py-2 text-right tabular-nums">{p.sizes.reduce((t, s) => t + (data.stock[stockKey(p.slug, c, s)] ?? 0), 0)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            );
          })}
          <p className="m-0 text-xs text-ad-mute">Case vide = stock non suivi (toujours disponible sur le site). Rouge = épuisé, orange = {low} ou moins.</p>
        </div>
      )}
      <Arrival open={arrival} onClose={() => setArrival(false)} />
    </>
  );
}

function Arrival({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, update, me } = useAdmin();
  const [slug, setSlug] = useState(data.products[0]?.slug ?? "");
  const p = data.products.find((x) => x.slug === slug);
  const [color, setColor] = useState<string>(p?.colors[0] ?? "");
  const [qty, setQty] = useState<Record<string, string>>({});
  const total = Object.values(qty).reduce((s, v) => s + (Number(v) || 0), 0);
  const save = () => {
    if (!p) return;
    update((d) => {
      for (const s of p.sizes) {
        const n = Math.round(Number(qty[s]) || 0);
        if (n > 0) moveStock(d, { slug: p.slug, color, size: s }, n, "arrivage", me.name);
      }
    }, `Arrivage enregistré : ${total} pièce${total > 1 ? "s" : ""}`);
    setQty({});
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nouvel arrivage"
      footer={
        <>
          <Button kind="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button onClick={save} disabled={!total}>
            Ajouter {total || ""} pièce{total > 1 ? "s" : ""}
          </Button>
        </>
      }
    >
      <div className="grid gap-3">
        <Field label="Pièce">
          <Select
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setColor(data.products.find((x) => x.slug === e.target.value)?.colors[0] ?? "");
              setQty({});
            }}
          >
            {data.products.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </Select>
        </Field>
        {p && (
          <>
            <div>
              <p className="m-0 mb-2 text-xs font-medium text-ad-mute">Couleur</p>
              <div className="flex flex-wrap gap-1.5">
                {p.colors.map((c) => (
                  <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c as ColorId)} className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-xs ${color === c ? "border-ad-ink bg-ad-ink text-white" : "border-ad-line"}`}>
                    <Swatch hex={colorHex(c, data.colors)} /> {colorName(c, data.colors)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="m-0 mb-2 text-xs font-medium text-ad-mute">Quantité reçue par taille</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {p.sizes.map((s) => (
                  <label key={s} className="text-center text-xs text-ad-mute">
                    {s}
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={qty[s] ?? ""}
                      onChange={(e) => setQty((x) => ({ ...x, [s]: e.target.value }))}
                      className="mt-1 block h-11 w-full rounded-lg border border-ad-line text-center text-[15px] text-ad-ink tabular-nums"
                    />
                    <span className="mt-0.5 block text-[10px]">en stock : {data.stock[stockKey(p.slug, color, s)] ?? "–"}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
