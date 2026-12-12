"use client";
/** Promo codes (typed by the customer in the bag) and sales (a % on pieces, shown crossed out on the site). */
import { useState } from "react";
import { CATEGORY_LABEL, type Category } from "@/lib/demos/magasin/catalog";
import { type Promo, uid } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { Badge, Button, Card, dateOnly, Empty, Field, frontOf, Input, money, PageHeader, Select, Thumb, Toggle } from "./ui";

export function Promos() {
  const { data, update } = useAdmin();
  const [draft, setDraft] = useState<Promo>({ id: "", code: "", pct: 10, scope: "all", active: true, until: null });
  const [bulk, setBulk] = useState<{ scope: "all" | Category; pct: number }>({ scope: "all", pct: 20 });
  const cats = [...new Set(data.products.map((p) => p.category))];
  const today = new Date().toISOString().slice(0, 10);

  const addCode = () => {
    const code = draft.code.trim().toUpperCase().replace(/\s+/g, "");
    if (!code) return;
    if (data.promos.some((p) => p.code === code)) return alert("Ce code existe déjà.");
    update((d) => {
      d.promos.unshift({ ...draft, id: uid(), code });
    }, `Code ${code} créé`);
    setDraft({ id: "", code: "", pct: 10, scope: "all", active: true, until: null });
  };
  const applySale = (pct: number) =>
    update((d) => {
      for (const p of d.products) if (bulk.scope === "all" || p.category === bulk.scope) p.salePct = pct;
    }, pct ? `Soldes de ${pct} % appliquées` : "Soldes retirées");

  const onSale = data.products.filter((p) => p.salePct > 0);

  return (
    <>
      <PageHeader title="Promos" sub="Codes promo à donner aux clients, et soldes affichées sur le site." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Codes promo">
          <div className="grid gap-3 rounded-xl bg-ad-bg p-3 sm:grid-cols-2">
            <Field label="Code">
              <Input value={draft.code} onChange={(e) => setDraft((x) => ({ ...x, code: e.target.value.toUpperCase() }))} placeholder="ETE20" className="uppercase" />
            </Field>
            <Field label="Réduction (%)">
              <Input type="number" min={1} max={90} value={draft.pct} onChange={(e) => setDraft((x) => ({ ...x, pct: Math.min(90, Math.max(1, Math.round(Number(e.target.value) || 1))) }))} />
            </Field>
            <Field label="Sur">
              <Select value={draft.scope} onChange={(e) => setDraft((x) => ({ ...x, scope: e.target.value as Promo["scope"] }))}>
                <option value="all">Toute la boutique</option>
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Jusqu'au (facultatif)">
              <Input type="date" min={today} value={draft.until ?? ""} onChange={(e) => setDraft((x) => ({ ...x, until: e.target.value || null }))} />
            </Field>
            <Button onClick={addCode} disabled={!draft.code.trim()} className="sm:col-span-2">
              Créer le code
            </Button>
          </div>
          {data.promos.length === 0 ? (
            <div className="mt-3">
              <Empty>Aucun code.</Empty>
            </div>
          ) : (
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {data.promos.map((p) => {
                const expired = !!p.until && p.until < today;
                return (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-ad-line px-3 py-2">
                    <span className="font-ad-display text-lg tracking-wide">{p.code}</span>
                    <span className="flex-1 text-xs text-ad-mute">
                      −{p.pct} % · {p.scope === "all" ? "toute la boutique" : CATEGORY_LABEL[p.scope]}
                      {p.until && ` · jusqu'au ${dateOnly(p.until)}`}
                    </span>
                    {expired && <Badge>expiré</Badge>}
                    <Toggle on={p.active} onChange={(v) => update((d) => void (d.promos.find((x) => x.id === p.id)!.active = v))} label={p.active ? "Actif" : "Inactif"} />
                    <button type="button" onClick={() => confirm(`Supprimer le code ${p.code} ?`) && update((d) => void (d.promos = d.promos.filter((x) => x.id !== p.id)), "Code supprimé")} className="min-h-9 text-xs text-ad-bad">
                      Supprimer
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card title="Soldes">
          <div className="grid gap-3 rounded-xl bg-ad-bg p-3 sm:grid-cols-[1fr_110px]">
            <Field label="Pièces concernées">
              <Select value={bulk.scope} onChange={(e) => setBulk((x) => ({ ...x, scope: e.target.value as "all" | Category }))}>
                <option value="all">Toute la boutique</option>
                {cats.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABEL[c]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Remise (%)">
              <Input type="number" min={1} max={90} value={bulk.pct} onChange={(e) => setBulk((x) => ({ ...x, pct: Math.min(90, Math.max(1, Math.round(Number(e.target.value) || 1))) }))} />
            </Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button onClick={() => applySale(bulk.pct)}>Appliquer −{bulk.pct} %</Button>
              <Button kind="ghost" onClick={() => applySale(0)}>
                Retirer les soldes
              </Button>
            </div>
          </div>
          <p className="m-0 mt-3 text-xs text-ad-mute">Pour une seule pièce : Produits → la pièce → « Soldes (%) ».</p>
          {onSale.length > 0 && (
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {onSale.map((p) => (
                <li key={p.slug} className="flex items-center gap-3 text-[13px]">
                  <Thumb src={frontOf(p.photos, p.colors[0])} size={36} />
                  <a href={`#/produits/${p.slug}`} className="min-w-0 flex-1 truncate text-ad-ink">
                    {p.name}
                  </a>
                  <Badge cls="bg-ad-bad text-white">−{p.salePct} %</Badge>
                  <span className="text-xs text-ad-mute">{p.price === null ? money(null) : money(Math.round(p.price * (1 - p.salePct / 100)))}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
