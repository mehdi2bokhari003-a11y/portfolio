"use client";
/** Home sections after the rack: lookbook (perspective carousel), new in (4-column grid), newsletter. */
import { useRef, useState } from "react";
import { COLORS, displayName, LOOKBOOK, NEW_IN, productBySlug } from "@/lib/demos/brume/catalog";
import { formatDH, productHref } from "@/lib/demos/brume/url";
import { GarmentVisual } from "./Garment";
import { useShop } from "./Shop";

function Arrow({ dir, label, onClick }: { dir: -1 | 1; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid size-11 place-items-center rounded-full border border-[#DADAD6] bg-white hover:bg-br-card">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" aria-hidden="true">
        <path d={dir < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
      </svg>
    </button>
  );
}

/** Lookbook: cards rotate towards the centre (rotateY by distance); arrows, swipe or ←/→. */
export function Lookbook() {
  const { t, lang } = useShop();
  const [active, setActive] = useState(2);
  const start = useRef<number | null>(null);
  const n = LOOKBOOK.length;
  const go = (d: number) => setActive((a) => (a + d + n) % n);

  return (
    <section className="mx-auto max-w-[1360px] px-5 pt-16 md:px-10 md:pt-[72px]" aria-labelledby="br-lookbook">
      <div className="flex items-baseline justify-between">
        <h2 id="br-lookbook" className="m-0 font-br-serif text-4xl font-normal md:text-[44px]">
          {t.home.lookbook}
        </h2>
        <div className="flex gap-1.5">
          <Arrow dir={-1} label={t.home.prev} onClick={() => go(-1)} />
          <Arrow dir={1} label={t.home.next} onClick={() => go(1)} />
        </div>
      </div>
      <div
        className="relative mt-6 h-[320px] touch-pan-y overflow-hidden [perspective:1400px] md:h-[430px]"
        role="group"
        aria-roledescription="carousel"
        aria-label={t.home.lookbook}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          else if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => (start.current = e.clientX)}
        onPointerUp={(e) => {
          if (start.current === null) return;
          const dx = e.clientX - start.current;
          start.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        {LOOKBOOK.map((b, i) => {
          // Cyclic distance to the active card, in −2…2
          let d = i - active;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const p = productBySlug(b.slug)!;
          const tilt = d === 0 ? "" : `rotateY(${-Math.sign(d) * (Math.abs(d) === 1 ? 16 : 28)}deg) scale(${Math.abs(d) === 1 ? 0.94 : 0.86})`;
          const label = t.home.look(i + 1, b.place);
          return (
            <div
              key={b.place}
              aria-hidden={d !== 0}
              className="br-card3d absolute top-1/2 left-1/2 flex items-center justify-center overflow-hidden rounded-md shadow-[0_18px_30px_rgba(0,0,0,.08)]"
              style={{
                width: d === 0 ? "var(--lb-w-on)" : "var(--lb-w)",
                height: d === 0 ? "var(--lb-h-on)" : "var(--lb-h)",
                background: b.bg,
                transform: `translate(calc(-50% + ${d} * var(--lb-step)), -50%) ${tilt}`,
                zIndex: 10 - Math.abs(d),
                opacity: Math.abs(d) > 2 ? 0 : 1,
                ["--lb-w-on" as string]: "clamp(200px, 22vw, 300px)",
                ["--lb-h-on" as string]: "clamp(260px, 28vw, 380px)",
                ["--lb-w" as string]: "clamp(150px, 16vw, 220px)",
                ["--lb-h" as string]: "clamp(210px, 23vw, 320px)",
                ["--lb-step" as string]: "clamp(150px, 18.5vw, 252px)",
              }}
            >
              <div className="w-[68%]">
                <GarmentVisual slug={b.slug} colorId={b.color} kind={p.kind} color={COLORS[b.color].hex} hanger={false} label={`${label} — ${displayName(p, b.color, lang)}`} sizes="220px" />
              </div>
              <span className="absolute bottom-3 left-3.5 rounded-[2px] bg-white/85 px-2 py-1 text-xs text-br-ink">{label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function NewIn() {
  const { t, lang } = useShop();
  return (
    <section id="nouveautes" className="mx-auto max-w-[1360px] px-5 pt-16 md:px-10 md:pt-20" aria-labelledby="br-new">
      <div className="flex items-baseline justify-between">
        <h2 id="br-new" className="m-0 font-br-serif text-4xl font-normal md:text-[44px]">
          {t.home.newIn}
        </h2>
        <a href="/demos/brume/collection" className="inline-flex min-h-11 items-center text-xs tracking-[0.08em] uppercase">
          {t.home.seeAll}
        </a>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {NEW_IN.map((n) => {
          const p = productBySlug(n.slug)!;
          const name = displayName(p, n.color, lang);
          return (
            <a key={`${n.slug}-${n.color}`} href={productHref(n.slug, n.color)} className="flex flex-col gap-2.5 no-underline">
              <div className="flex justify-center rounded bg-br-card px-[12%] pt-6 pb-4">
                <GarmentVisual slug={n.slug} colorId={n.color} kind={p.kind} zip={p.zip} color={COLORS[n.color].hex} hanger={false} label={name} sizes="(min-width: 768px) 22vw, 45vw" />
              </div>
              <div className="flex justify-between gap-3 text-[13px]">
                <span>{name}</span>
                <span className="text-[#555]">{formatDH(p.price, t.locale)}</span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Newsletter() {
  const { t, attract } = useShop();
  const [done, setDone] = useState(false);
  return (
    <section className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-8 px-5 pt-20 pb-10 md:px-10 md:pt-24" aria-labelledby="br-news">
      <div>
        <p className="m-0 mb-2 text-xs tracking-[0.12em] text-br-mute uppercase">{t.home.newsletterKick}</p>
        <h2 id="br-news" className="m-0 font-br-serif text-3xl font-normal md:text-4xl">
          {t.home.newsletterTitle}
        </h2>
      </div>
      <form
        className="br-attract-hide w-full sm:w-auto"
        onSubmit={(e) => {
          e.preventDefault();
          setDone(true);
        }}
      >
        <fieldset disabled={attract} className="m-0 flex items-end border-0 p-0">
          <label className="flex flex-1 flex-col gap-1.5 text-xs text-br-mute">
            {t.home.email}
            <input required type="email" placeholder={t.home.emailPlaceholder} className="min-h-12 w-full border border-r-0 border-[#CFCFCB] bg-white px-3.5 text-sm text-br-ink sm:w-[280px]" />
          </label>
          <button type="submit" className="min-h-12 bg-br-ink px-5 text-[13px] font-medium text-br-bg">
            {t.home.subscribe}
          </button>
        </fieldset>
        <p className="m-0 mt-2 min-h-[1.5em] text-xs text-br-mute" aria-live="polite">
          {done ? t.home.subscribed : ""}
        </p>
      </form>
    </section>
  );
}
