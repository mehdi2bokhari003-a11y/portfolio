"use client";
/**
 * Products: list (search, category, hidden), then the editor: name, brand, category, price, sale,
 * "Nouveau", hidden, sizes, colours (existing or new) and one photo per colour (front, back), either
 * as it is or with the background removed. A colour without a front photo is not shown on the site.
 */
import { useRef, useState } from "react";
import { ALL_SIZES, CATEGORY_LABEL, type Category, type ColorId, type Size, stockKey } from "@/lib/demos/magasin/catalog";
import { type AdminProduct, sizesFor } from "@/lib/demos/magasin/store";
import { productHref } from "@/lib/demos/magasin/url";
import { useAdmin } from "./AdminApp";
import { cutOutPhoto, preparePhoto } from "./photo";
import { Badge, Button, Card, colorHex, colorName, Empty, Field, frontOf, Input, money, PageHeader, photoUrl, Select, Swatch, Tabs, Textarea, Toggle } from "./ui";

const CATS = Object.keys(CATEGORY_LABEL) as Category[];

export function Products() {
  const { data, go } = useAdmin();
  const [cat, setCat] = useState<"all" | Category>("all");
  const [q, setQ] = useState("");
  const list = data.products.filter((p) => (cat === "all" || p.category === cat) && (!q || `${p.name} ${p.brand ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const used = CATS.filter((c) => data.products.some((p) => p.category === c));
  const stockOf = (p: AdminProduct) => p.colors.reduce((s, c) => s + p.sizes.reduce((t, z) => t + (data.stock[stockKey(p.slug, c, z)] ?? 0), 0), 0);

  return (
    <>
      <PageHeader title="Produits" sub={`${data.products.length} pièces, ${data.products.filter((p) => !p.hidden).length} en ligne`} action={<Button onClick={() => go("produits/nouveau")}>+ Ajouter une pièce</Button>} />
      <div className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={cat} onChange={setCat} items={[{ id: "all" as const, label: "Toutes", count: data.products.length }, ...used.map((c) => ({ id: c, label: CATEGORY_LABEL[c], count: data.products.filter((p) => p.category === c).length }))]} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher une pièce" aria-label="Chercher une pièce" className="min-h-10 rounded-lg border border-ad-line bg-white px-3 text-[13px] md:w-64" />
      </div>
      {list.length === 0 ? (
        <Empty>Aucune pièce.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <button key={p.slug} type="button" onClick={() => go(`produits/${p.slug}`)} className={`flex flex-col overflow-hidden rounded-xl border border-ad-line bg-white text-left hover:border-ad-ink ${p.hidden ? "opacity-60" : ""}`}>
              <span className="relative block aspect-[5/6] bg-ad-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {frontOf(p.photos, p.colors[0]) && <img src={frontOf(p.photos, p.colors[0])} alt="" className="absolute inset-0 size-full object-contain p-3" />}
                <span className="absolute top-2 left-2 flex flex-wrap gap-1">
                  {p.hidden && <Badge cls="bg-ad-ink text-white">Masquée</Badge>}
                  {p.isNew && <Badge cls="bg-white text-ad-ink">Nouveau</Badge>}
                  {p.salePct > 0 && <Badge cls="bg-ad-bad text-white">−{p.salePct} %</Badge>}
                </span>
              </span>
              <span className="grid gap-0.5 p-3">
                <span className="text-[10px] tracking-[0.12em] text-ad-mute uppercase">
                  {CATEGORY_LABEL[p.category]}
                  {p.brand && ` · ${p.brand}`}
                </span>
                <span className="truncate text-[13px] font-medium">{p.name}</span>
                <span className="flex items-center justify-between gap-2 text-xs text-ad-mute">
                  {money(p.price)}
                  <span className="flex gap-0.5">
                    {p.colors.map((c) => (
                      <Swatch key={c} hex={colorHex(c, data.colors)} />
                    ))}
                  </span>
                </span>
                <span className="text-[11px] text-ad-mute">{stockOf(p)} en stock</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "piece";

function blank(): AdminProduct {
  return { slug: "", category: "t-shirts", name: "", colorInName: false, brand: "", colors: [], sizes: sizesFor("t-shirts"), description: "", photos: {}, isNew: true, price: null, salePct: 0, hidden: false, createdAt: new Date().toISOString() };
}

export function ProductEditor({ slug }: { slug: string }) {
  const { data, update, go, owner } = useAdmin();
  const isNew = slug === "nouveau";
  const existing = data.products.find((p) => p.slug === slug);
  const [d, setD] = useState<AdminProduct>(() => (existing ? JSON.parse(JSON.stringify(existing)) : blank()));
  const [newColor, setNewColor] = useState({ fr: "", hex: "#777777" });
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const set = (patch: Partial<AdminProduct>) => setD((x) => ({ ...x, ...patch }));

  if (!isNew && !existing) return <Empty>Pièce introuvable.</Empty>;
  const groupSizes = d.category === "sneakers" ? ALL_SIZES.filter((s) => /^\d/.test(s)) : d.category === "accessoires" ? (["TU"] as Size[]) : ALL_SIZES.filter((s) => /^[A-Z]/.test(s) && s !== "TU");
  const free = Object.keys(data.colors).filter((c) => !d.colors.includes(c as ColorId));

  const addColor = (c: string) => set({ colors: [...d.colors, c as ColorId] });
  const createColor = () => {
    const fr = newColor.fr.trim();
    if (!fr) return;
    const id = slugify(fr);
    update((x) => {
      x.colors[id] = { id, fr, hex: newColor.hex };
    });
    if (!d.colors.includes(id as ColorId)) addColor(id);
    setNewColor({ fr: "", hex: "#777777" });
  };
  const removeColor = (c: string) => {
    const photos = { ...d.photos };
    delete photos[c as ColorId];
    set({ colors: d.colors.filter((x) => x !== c), photos });
  };
  const upload = async (c: string, side: "front" | "back", file: File | undefined, cut: boolean) => {
    if (!file) return;
    setErr("");
    try {
      setBusy(cut ? "Détourage…" : "Préparation…");
      const url = cut ? await cutOutPhoto(file, setBusy) : await preparePhoto(file);
      setD((x) => ({ ...x, photos: { ...x.photos, [c]: { ...(x.photos[c as ColorId] ?? { front: url }), [side]: url } } }));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Photo impossible à traiter.");
    } finally {
      setBusy(null);
    }
  };
  const removePhoto = (c: string, side: "front" | "back") => {
    const ph = { ...d.photos };
    if (side === "front") delete ph[c as ColorId];
    else if (ph[c as ColorId]) ph[c as ColorId] = { front: ph[c as ColorId]!.front };
    set({ photos: ph });
  };

  const save = () => {
    if (!d.name.trim()) return setErr("Donnez un nom à la pièce.");
    if (!d.sizes.length) return setErr("Choisissez au moins une taille.");
    if (!d.colors.length) return setErr("Ajoutez au moins une couleur.");
    let finalSlug = d.slug;
    const ok = update((x) => {
      const clean: AdminProduct = { ...d, name: d.name.trim(), brand: d.brand?.trim() || undefined, description: d.description.trim() };
      if (isNew) {
        let s = slugify(clean.name);
        while (x.products.some((p) => p.slug === s)) s = `${s}-${Math.floor(Math.random() * 90 + 10)}`;
        clean.slug = s;
        finalSlug = s;
        x.products.unshift(clean);
      } else {
        x.products = x.products.map((p) => (p.slug === slug ? clean : p));
        // Rack pieces of a removed colour leave the rack
        x.rack = x.rack.filter((r) => r.slug !== slug || clean.colors.includes(r.color as ColorId));
      }
    }, isNew ? "Pièce ajoutée" : "Modifications enregistrées");
    if (ok && isNew) go(`produits/${finalSlug}`);
  };
  const remove = () => {
    if (!confirm(`Supprimer « ${d.name} » ? Elle disparaît du site, du portant et du stock.`)) return;
    update((x) => {
      x.products = x.products.filter((p) => p.slug !== slug);
      x.rack = x.rack.filter((r) => r.slug !== slug);
      for (const k of Object.keys(x.stock)) if (k.startsWith(`${slug}|`)) delete x.stock[k];
    }, "Pièce supprimée");
    go("produits");
  };

  return (
    <>
      <button type="button" onClick={() => go("produits")} className="mb-3 min-h-9 text-[13px] text-ad-mute">
        ← Produits
      </button>
      <PageHeader
        title={isNew ? "Nouvelle pièce" : d.name || "Pièce"}
        sub={!isNew && !d.hidden ? <a href={productHref(slug)} target="_blank" rel="noopener" className="text-ad-ink">Voir sur le site ↗</a> : undefined}
        action={
          <>
            {!isNew && owner && (
              <Button kind="danger" onClick={remove}>
                Supprimer
              </Button>
            )}
            <Button onClick={save} disabled={!!busy}>
              {isNew ? "Ajouter la pièce" : "Enregistrer"}
            </Button>
          </>
        }
      />
      {err && (
        <p role="alert" className="m-0 mb-4 rounded-lg bg-[#fbe5e3] px-3 py-2 text-[13px] text-ad-bad">
          {err}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <div className="grid content-start gap-5">
          <Card title="Informations">
            <div className="grid gap-3">
              <Field label="Nom">
                <Input value={d.name} onChange={(e) => set({ name: e.target.value })} placeholder="Hoodie Reverie" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Marque (facultatif)">
                  <Input value={d.brand ?? ""} onChange={(e) => set({ brand: e.target.value })} list="ad-brands" />
                  <datalist id="ad-brands">
                    {[...new Set(data.products.flatMap((p) => (p.brand ? [p.brand] : [])))].map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </Field>
                <Field label="Catégorie">
                  <Select
                    value={d.category}
                    onChange={(e) => {
                      const c = e.target.value as Category;
                      set({ category: c, sizes: sizesFor(c) });
                    }}
                  >
                    {CATS.map((c) => (
                      <option key={c} value={c}>
                        {CATEGORY_LABEL[c]}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label="Description">
                <Textarea rows={3} value={d.description} onChange={(e) => set({ description: e.target.value })} />
              </Field>
              <Toggle on={d.colorInName} onChange={(v) => set({ colorInName: v })} label="Ajouter la couleur au nom (« Hoodie Reverie noir »)" />
            </div>
          </Card>
          <Card title="Prix et visibilité">
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Prix (DH)" hint="Vide = « Prix sur demande »">
                  <Input type="number" min={0} inputMode="numeric" value={d.price ?? ""} onChange={(e) => set({ price: e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value))) })} />
                </Field>
                <Field label="Soldes (%)" hint={d.salePct > 0 && d.price ? `Prix soldé : ${Math.round(d.price * (1 - d.salePct / 100))} DH` : "0 = pas de soldes"}>
                  <Input type="number" min={0} max={90} inputMode="numeric" value={d.salePct || ""} onChange={(e) => set({ salePct: Math.min(90, Math.max(0, Math.round(Number(e.target.value) || 0))) })} />
                </Field>
              </div>
              <Toggle on={!!d.isNew} onChange={(v) => set({ isNew: v })} label="Dans « La rotation de la semaine » (badge Nouveau)" />
              <Toggle on={!d.hidden} onChange={(v) => set({ hidden: !v })} label="En ligne sur le site" />
            </div>
          </Card>
          <Card title="Tailles">
            <div className="flex flex-wrap gap-2">
              {groupSizes.map((s) => {
                const on = d.sizes.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set({ sizes: on ? d.sizes.filter((x) => x !== s) : groupSizes.filter((x) => x === s || d.sizes.includes(x)) })}
                    className={`min-h-10 min-w-12 rounded-lg border px-3 text-[13px] ${on ? "border-ad-ink bg-ad-ink text-white" : "border-ad-line bg-white"}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <Card title="Couleurs et photos">
          {busy && (
            <p role="status" className="m-0 mb-3 rounded-lg bg-[#e8eefb] px-3 py-2 text-[13px] text-ad-info">
              {busy}
            </p>
          )}
          <p className="m-0 mb-3 text-xs text-ad-mute">
            « Photo détourée » retire le fond automatiquement (20 à 30 s la première fois). Meilleur résultat : la pièce seule, à plat ou sur un cintre, devant un mur uni, sans main ni étiquette devant.
          </p>
          {d.colors.length === 0 && <Empty>Ajoutez une couleur, puis sa photo.</Empty>}
          <ul className="m-0 grid list-none gap-3 p-0">
            {d.colors.map((c) => (
              <li key={c} className="rounded-xl border border-ad-line p-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[13px] font-medium">
                    <Swatch hex={colorHex(c, data.colors)} /> {colorName(c, data.colors)}
                    {!d.photos[c as ColorId] && <Badge cls="bg-[#fff1dc] text-ad-warn">! sans photo : pas sur le site</Badge>}
                  </span>
                  <button type="button" onClick={() => removeColor(c)} className="min-h-9 text-xs text-ad-bad">
                    Retirer
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(["front", "back"] as const).map((side) => (
                    <PhotoSlot
                      key={side}
                      label={side === "front" ? "Face" : "Dos (facultatif)"}
                      src={photoUrl(side === "front" ? d.photos[c as ColorId]?.front : d.photos[c as ColorId]?.back)}
                      disabled={!!busy || (side === "back" && !d.photos[c as ColorId])}
                      onFile={(f, cut) => upload(c, side, f, cut)}
                      onRemove={() => removePhoto(c, side)}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-3 border-t border-ad-line pt-4">
            {free.length > 0 && (
              <div>
                <p className="m-0 mb-2 text-xs font-medium text-ad-mute">Ajouter une couleur</p>
                <div className="flex flex-wrap gap-1.5">
                  {free.map((c) => (
                    <button key={c} type="button" onClick={() => addColor(c)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ad-line bg-white px-3 text-xs hover:border-ad-ink">
                      <Swatch hex={colorHex(c, data.colors)} /> {colorName(c, data.colors)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <Field label="Nouvelle couleur">
                <Input value={newColor.fr} onChange={(e) => setNewColor((x) => ({ ...x, fr: e.target.value }))} placeholder="Beige sable" className="w-44" />
              </Field>
              <label className="grid size-11 cursor-pointer place-items-center rounded-lg border border-ad-line bg-white" title="Teinte">
                <span className="sr-only">Teinte</span>
                <input type="color" value={newColor.hex} onChange={(e) => setNewColor((x) => ({ ...x, hex: e.target.value }))} className="size-7 cursor-pointer border-0 bg-transparent p-0" />
              </label>
              <Button kind="ghost" onClick={createColor} disabled={!newColor.fr.trim()}>
                Créer
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function PhotoSlot({ label, src, disabled, onFile, onRemove }: { label: string; src: string; disabled: boolean; onFile: (f: File | undefined, cut: boolean) => void; onRemove: () => void }) {
  const plain = useRef<HTMLInputElement>(null);
  const cut = useRef<HTMLInputElement>(null);
  return (
    <div>
      <p className="m-0 mb-1 text-xs text-ad-mute">{label}</p>
      <div className="relative grid aspect-[5/6] place-items-center overflow-hidden rounded-lg bg-ad-soft">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="absolute inset-0 size-full object-contain p-2" />
        ) : (
          <span className="px-3 text-center text-xs text-ad-mute">Pas de photo</span>
        )}
      </div>
      <div className="mt-2 grid gap-1.5">
        <Button kind="primary" small disabled={disabled} onClick={() => cut.current?.click()}>
          Photo détourée
        </Button>
        <Button kind="ghost" small disabled={disabled} onClick={() => plain.current?.click()}>
          Photo telle quelle
        </Button>
        {src && (
          <button type="button" onClick={onRemove} className="min-h-8 text-xs text-ad-mute underline underline-offset-2">
            Retirer la photo
          </button>
        )}
      </div>
      <input ref={cut} type="file" accept="image/*" hidden onChange={(e) => (onFile(e.target.files?.[0], true), (e.target.value = ""))} />
      <input ref={plain} type="file" accept="image/*" hidden onChange={(e) => (onFile(e.target.files?.[0], false), (e.target.value = ""))} />
    </div>
  );
}
