"use client";
/** Settings (owner): shop info, delivery fees per city, low-stock threshold, accounts and codes, demo data. */
import { useRef, useState } from "react";
import { CITIES, CITY_LABEL, type City } from "@/lib/demos/magasin/catalog";
import { type Account, reset, type Role, type Settings as S, uid, update as storeUpdate, withExamples } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { preparePhoto } from "./photo";
import { Badge, Button, Card, Field, Input, PageHeader, Select } from "./ui";

export function Settings() {
  const { data, update, me, toast } = useAdmin();
  const [s, setS] = useState<S>(() => JSON.parse(JSON.stringify(data.settings)));
  const dirty = JSON.stringify(s) !== JSON.stringify(data.settings);
  const set = (patch: Partial<S>) => setS((x) => ({ ...x, ...patch }));
  const logo = useRef<HTMLInputElement>(null);
  const [acc, setAcc] = useState<{ name: string; role: Role; pin: string }>({ name: "", role: "gerant", pin: "" });

  const fee = (c: City, v: string) => set({ shipping: { ...s.shipping, [c]: v === "" ? null : Math.max(0, Math.round(Number(v))) } });
  const addAccount = () => {
    if (!acc.name.trim() || !/^\d{4,8}$/.test(acc.pin)) return toast("Nom et code de 4 à 8 chiffres.");
    update((d) => void d.accounts.push({ id: uid(), name: acc.name.trim(), role: acc.role, pin: acc.pin }), "Compte créé");
    setAcc({ name: "", role: "gerant", pin: "" });
  };
  const changePin = (a: Account) => {
    const pin = prompt(`Nouveau code pour ${a.name} (4 à 8 chiffres) :`) ?? "";
    if (!pin) return;
    if (!/^\d{4,8}$/.test(pin)) return toast("Le code doit faire 4 à 8 chiffres.");
    update((d) => void (d.accounts.find((x) => x.id === a.id)!.pin = pin), "Code changé");
  };
  const owners = data.accounts.filter((a) => a.role === "proprietaire").length;

  return (
    <>
      <PageHeader
        title="Réglages"
        action={
          <Button disabled={!dirty} onClick={() => update((d) => void (d.settings = { ...s, instagramHandle: s.instagramHandle.replace(/^@/, "") }), "Réglages enregistrés")}>
            Enregistrer
          </Button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Le magasin">
          <div className="grid gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-16 w-32 place-items-center rounded-lg bg-ad-soft p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.logo ? <img src={s.logo} alt="Logo" className="max-h-full max-w-full" /> : <span className="text-xs text-ad-mute">Pas de logo</span>}
              </span>
              <Button small kind="ghost" onClick={() => logo.current?.click()}>
                Changer le logo
              </Button>
              <input
                ref={logo}
                type="file"
                accept="image/*"
                hidden
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) set({ logo: await preparePhoto(f) });
                }}
              />
            </div>
            <Field label="Nom du magasin">
              <Input value={s.name} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            <Field label="WhatsApp des commandes" hint="Format international, ex. 2126XXXXXXXX. Vide = le client choisit le destinataire.">
              <Input type="tel" value={s.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="2126XXXXXXXX" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Instagram (lien)">
                <Input type="url" value={s.instagramUrl} onChange={(e) => set({ instagramUrl: e.target.value })} />
              </Field>
              <Field label="Compte Instagram">
                <Input value={s.instagramHandle} onChange={(e) => set({ instagramHandle: e.target.value })} />
              </Field>
            </div>
            <Field label="Téléphone du magasin (pied de page)">
              <Input type="tel" value={s.phone} onChange={(e) => set({ phone: e.target.value })} />
            </Field>
            <Field label="Adresse (pied de page)">
              <Input value={s.address} onChange={(e) => set({ address: e.target.value })} placeholder="Rue…, Tanger" />
            </Field>
            <Field label="Horaires (pied de page)">
              <Input value={s.hours} onChange={(e) => set({ hours: e.target.value })} placeholder="Tous les jours, 10 h – 22 h" />
            </Field>
          </div>
        </Card>

        <div className="grid content-start gap-5">
          <Card title="Frais de livraison">
            <p className="m-0 mb-3 text-xs text-ad-mute">En DH. Vide = « à confirmer » ; 0 = offerte.</p>
            <div className="grid grid-cols-2 gap-3">
              {CITIES.map((c) => (
                <Field key={c} label={CITY_LABEL[c]}>
                  <Input type="number" min={0} inputMode="numeric" value={s.shipping[c] ?? ""} onChange={(e) => fee(c, e.target.value)} />
                </Field>
              ))}
            </div>
          </Card>
          <Card title="Stock">
            <Field label="Seuil de stock bas" hint="À ce nombre ou moins, la taille est signalée au tableau de bord et « Plus que N » s'affiche sur le site.">
              <Input type="number" min={0} max={20} value={s.lowStock} onChange={(e) => set({ lowStock: Math.min(20, Math.max(0, Math.round(Number(e.target.value) || 0))) })} className="w-28" />
            </Field>
          </Card>
        </div>

        <Card title="Comptes">
          <ul className="m-0 grid list-none gap-2 p-0">
            {data.accounts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-ad-line px-3 py-2 text-[13px]">
                <span className="flex-1 font-medium">
                  {a.name} {a.id === me.id && <span className="text-xs font-normal text-ad-mute">(vous)</span>}
                </span>
                <Badge cls={a.role === "proprietaire" ? "bg-ad-ink text-white" : undefined}>{a.role === "proprietaire" ? "Propriétaire" : "Gérant"}</Badge>
                <Button small kind="ghost" onClick={() => changePin(a)}>
                  Changer le code
                </Button>
                <Button
                  small
                  kind="danger"
                  disabled={a.id === me.id || (a.role === "proprietaire" && owners <= 1)}
                  onClick={() => confirm(`Supprimer le compte ${a.name} ?`) && update((d) => void (d.accounts = d.accounts.filter((x) => x.id !== a.id)), "Compte supprimé")}
                >
                  Supprimer
                </Button>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid gap-2 rounded-xl bg-ad-bg p-3 sm:grid-cols-[1fr_130px_110px_auto] sm:items-end">
            <Field label="Nom">
              <Input value={acc.name} onChange={(e) => setAcc((x) => ({ ...x, name: e.target.value }))} />
            </Field>
            <Field label="Rôle">
              <Select value={acc.role} onChange={(e) => setAcc((x) => ({ ...x, role: e.target.value as Role }))}>
                <option value="gerant">Gérant</option>
                <option value="proprietaire">Propriétaire</option>
              </Select>
            </Field>
            <Field label="Code">
              <Input inputMode="numeric" type="password" autoComplete="new-password" value={acc.pin} onChange={(e) => setAcc((x) => ({ ...x, pin: e.target.value.replace(/\D/g, "").slice(0, 8) }))} />
            </Field>
            <Button onClick={addAccount}>Ajouter</Button>
          </div>
          <p className="m-0 mt-3 text-xs text-ad-mute">Le gérant gère commandes, produits, stock, caisse et clients ; il ne voit ni le chiffre d&apos;affaires, ni les promos, ni ces réglages.</p>
        </Card>

        <Card title="Données de démonstration">
          <p className="m-0 text-[13px] text-ad-mute">
            Pour présenter l&apos;admin : des commandes, des clients et des prix d&apos;exemple (marqués « exemple »), un code promo BMH10. Tout reste dans ce navigateur.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              kind="ghost"
              onClick={() => {
                try {
                  storeUpdate(withExamples);
                  toast("Exemples ajoutés");
                } catch (e) {
                  toast(e instanceof Error ? e.message : "Impossible.");
                }
              }}
            >
              Ajouter des exemples
            </Button>
            <Button kind="danger" onClick={() => confirm("Tout remettre à zéro ? Produits, stock, commandes et réglages reviennent au départ.") && (reset(), toast("Données remises à zéro"))}>
              Tout remettre à zéro
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}
