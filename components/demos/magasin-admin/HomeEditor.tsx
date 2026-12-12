"use client";
/**
 * Home page of the site: texts (banner, pitch, story), the best-sellers rack (pieces and order),
 * "La rotation de la semaine" (pieces marked Nouveau), photos of the category tiles and of the story.
 */
import { useRef, useState } from "react";
import { CATEGORY_LABEL, type Category } from "@/lib/demos/magasin/catalog";
import { INSTA_POSTS } from "@/lib/demos/magasin/instagram";
import type { Settings } from "@/lib/demos/magasin/store";
import { useAdmin } from "./AdminApp";
import { preparePhoto } from "./photo";
import { Button, Card, colorName, Empty, Field, frontOf, Input, Modal, PageHeader, Textarea, Thumb, Toggle } from "./ui";

export function HomeEditor() {
  const { data, update } = useAdmin();
  const [s, setS] = useState<Settings>(() => JSON.parse(JSON.stringify(data.settings)));
  const [picker, setPicker] = useState<null | { title: string; onPick: (src: string) => void }>(null);
  const [addRack, setAddRack] = useState(false);
  const dirty = JSON.stringify(s) !== JSON.stringify(data.settings);
  const set = (patch: Partial<Settings>) => setS((x) => ({ ...x, ...patch }));
  const cats = [...new Set(data.products.filter((p) => !p.hidden).map((p) => p.category))] as Category[];

  const rackItems = data.rack.map((r, i) => ({ r, i, p: data.products.find((p) => p.slug === r.slug) }));
  const move = (i: number, by: number) =>
    update((d) => {
      const j = i + by;
      if (j < 0 || j >= d.rack.length) return;
      [d.rack[i], d.rack[j]] = [d.rack[j], d.rack[i]];
    });

  return (
    <>
      <PageHeader
        title="Page d'accueil"
        sub={
          <>
            Ce que les clients voient en arrivant. <a href="/demos/magasin" target="_blank" rel="noopener" className="text-ad-ink">Voir le site ↗</a>
          </>
        }
        action={
          <Button disabled={!dirty} onClick={() => update((d) => void (d.settings = s), "Page d'accueil enregistrée")}>
            Enregistrer les textes et photos
          </Button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Best-sellers (le portant en haut)" action={<Button small kind="ghost" onClick={() => setAddRack(true)} disabled={data.rack.length >= 12}>+ Ajouter</Button>}>
          <p className="m-0 mb-3 text-xs text-ad-mute">8 pièces conseillées, 12 au plus. L&apos;ordre est celui du portant, de gauche à droite.</p>
          {rackItems.length === 0 ? (
            <Empty>Le portant est vide.</Empty>
          ) : (
            <ol className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-2 p-0">
              {rackItems.map(({ r, i, p }) => (
                <li key={`${r.slug}-${r.color}-${i}`} className="flex items-center gap-2 rounded-xl border border-ad-line px-2 py-1.5">
                  <span className="w-5 text-center text-xs text-ad-mute">{i + 1}</span>
                  <Thumb src={p ? frontOf(p.photos, r.color) : ""} size={40} />
                  <span className="min-w-0 flex-1 text-[13px]">
                    <span className="block truncate">{p?.name ?? r.slug}</span>
                    <span className="block text-xs text-ad-mute">{colorName(r.color, data.colors)}</span>
                  </span>
                  <Button small kind="soft" className="w-9 shrink-0 !px-0" aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </Button>
                  <Button small kind="soft" className="w-9 shrink-0 !px-0" aria-label="Descendre" disabled={i === rackItems.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </Button>
                  <Button small kind="soft" className="w-9 shrink-0 !px-0" aria-label="Retirer du portant" onClick={() => update((d) => void d.rack.splice(i, 1), "Retirée du portant")}>
                    ✕
                  </Button>
                </li>
              ))}
            </ol>
          )}
        </Card>

        <Card title="Textes">
          <div className="grid gap-3">
            <Field label="Bandeau tout en haut">
              <Input value={s.banner} onChange={(e) => set({ banner: e.target.value })} />
            </Field>
            <Field label="Phrase sous le portant">
              <Textarea rows={2} value={s.pitch} onChange={(e) => set({ pitch: e.target.value })} />
            </Field>
            <Field label="Bloc « histoire » : titre">
              <Input value={s.storyTitle} onChange={(e) => set({ storyTitle: e.target.value })} />
            </Field>
            <Field label="Bloc « histoire » : texte">
              <Textarea rows={3} value={s.storyText} onChange={(e) => set({ storyText: e.target.value })} />
            </Field>
            <div className="flex items-center gap-3">
              <Thumb src={s.storyPhoto} size={64} />
              <Button kind="ghost" small onClick={() => setPicker({ title: "Photo du bloc « histoire »", onPick: (src) => set({ storyPhoto: src }) })}>
                Changer la photo
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Photos des catégories (bandeau noir)">
          <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-2 p-0">
            {cats.map((c) => {
              const src = s.categoryPhotos[c] || "";
              return (
                <li key={c} className="flex items-center gap-3">
                  <Thumb src={src || (() => {
                    const p = data.products.find((x) => x.category === c && !x.hidden);
                    return p ? frontOf(p.photos, p.colors[0]) : "";
                  })()} size={56} />
                  <span className="flex-1 text-[13px] font-medium">{CATEGORY_LABEL[c]}</span>
                  <Button kind="ghost" small onClick={() => setPicker({ title: `Photo : ${CATEGORY_LABEL[c]}`, onPick: (src2) => set({ categoryPhotos: { ...s.categoryPhotos, [c]: src2 } }) })}>
                    Changer
                  </Button>
                </li>
              );
            })}
          </ul>
          <p className="m-0 mt-3 text-xs text-ad-mute">Une catégorie apparaît dès qu&apos;une pièce en ligne en fait partie.</p>
        </Card>

        <Card title="La rotation de la semaine">
          <p className="m-0 mb-3 text-xs text-ad-mute">Les pièces cochées ont le badge « Nouveau » et apparaissent dans cette section.</p>
          <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-1 p-0">
            {data.products
              .filter((p) => !p.hidden)
              .map((p) => (
                <li key={p.slug} className="flex items-center gap-3">
                  <Thumb src={frontOf(p.photos, p.colors[0])} size={36} />
                  <span className="min-w-0 flex-1 truncate text-[13px]">{p.name}</span>
                  <Toggle on={!!p.isNew} onChange={(v) => update((d) => void (d.products.find((x) => x.slug === p.slug)!.isNew = v))} label={p.isNew ? "Oui" : "Non"} />
                </li>
              ))}
          </ul>
        </Card>
      </div>

      {picker && <PhotoPicker title={picker.title} onClose={() => setPicker(null)} onPick={(src) => (picker.onPick(src), setPicker(null))} />}
      <RackPicker open={addRack} onClose={() => setAddRack(false)} />
    </>
  );
}

function PhotoPicker({ title, onClose, onPick }: { title: string; onClose: () => void; onPick: (src: string) => void }) {
  const { data, toast } = useAdmin();
  const file = useRef<HTMLInputElement>(null);
  const sources = [...new Set([...INSTA_POSTS.map((p) => p.image), ...data.products.flatMap((p) => p.colors.map((c) => frontOf(p.photos, c)).filter(Boolean))])];
  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button kind="ghost" onClick={() => file.current?.click()}>
            Envoyer une photo
          </Button>
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                onPick(await preparePhoto(f));
              } catch (err) {
                toast(err instanceof Error ? err.message : "Photo impossible à traiter.");
              }
            }}
          />
        </>
      }
    >
      <p className="m-0 mb-3 text-xs text-ad-mute">Photos de l&apos;Instagram du magasin et des pièces :</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {sources.map((src) => (
          <button key={src.slice(0, 120)} type="button" onClick={() => onPick(src)} className="aspect-square overflow-hidden rounded-lg border border-ad-line bg-ad-soft hover:border-ad-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="size-full object-cover" loading="lazy" />
          </button>
        ))}
      </div>
    </Modal>
  );
}

function RackPicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, update } = useAdmin();
  const variants = data.products.filter((p) => !p.hidden && p.category !== "sneakers" && p.category !== "accessoires").flatMap((p) => p.colors.filter((c) => p.photos[c]).map((c) => ({ p, c })));
  return (
    <Modal open={open} onClose={onClose} title="Ajouter au portant" wide>
      <p className="m-0 mb-3 text-xs text-ad-mute">Le portant montre les vêtements suspendus (pas les chaussures ni les accessoires).</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {variants.map(({ p, c }) => {
          const on = data.rack.some((r) => r.slug === p.slug && r.color === c);
          return (
            <button
              key={`${p.slug}-${c}`}
              type="button"
              disabled={on}
              onClick={() => (update((d) => void d.rack.push({ slug: p.slug, color: c }), "Ajoutée au portant"), onClose())}
              className="flex flex-col items-center gap-1 rounded-xl border border-ad-line p-2 text-center text-xs hover:border-ad-ink disabled:opacity-40"
            >
              <Thumb src={frontOf(p.photos, c)} size={72} />
              <span className="line-clamp-2">{p.name}</span>
              <span className="text-ad-mute">{on ? "déjà sur le portant" : colorName(c, data.colors)}</span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
