"use client";
/** Home sections after the rack: weekly arrivals, catalogue with filters (category, brand, size), fitting room teaser, Instagram. */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_SIZES, BRANDS, CATEGORIES, CATEGORY_LABEL, type Category, type ColorId, COLORS, basePriceOf, displayName, priceOf, type Product, productSoldOut, SALES, soldOut, PRODUCTS, productBySlug, type Size } from "@/lib/demos/brume/catalog";
import { INSTA_POSTS, type InstaPost } from "@/lib/demos/brume/instagram";
import { shopName, SITE } from "@/lib/demos/brume/shop";
import { BASE, formatPrice, productHref } from "@/lib/demos/brume/url";
import { CATEGORY_EVENT } from "./Editorial";
import { ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

/**
 * Product card: colour swatches change the photo, the back shows on hover (mouse), and a quick add
 * (sizes) appears on hover / focus, or with the "+" button on touch screens.
 */
function Card({ p, badge }: { p: Product; badge?: string }) {
  const { t, add } = useShop();
  const [color, setColor] = useState<ColorId>(p.colors[0]);
  const [quick, setQuick] = useState(false);
  const [added, setAdded] = useState<Size | null>(null);
  const name = displayName(p, color);
  const href = productHref(p.slug, color);
  const hasBack = !!p.photos[color]?.back;
  const out = productSoldOut(p);
  const sale = SALES[p.slug] ?? 0;
  const quickAdd = (size: Size) => {
    if (add({ slug: p.slug, color, size })) {
      setAdded(size);
      window.setTimeout(() => setAdded(null), 1600);
    }
  };
  return (
    <div className="group/card flex flex-col gap-2.5">
      <div className="relative overflow-hidden rounded bg-br-card transition-colors group-hover/card:bg-[#E9E9E5]">
        <a href={href} aria-label={name} className="relative flex justify-center px-[10%] pt-6 pb-4">
          <ProductImage slug={p.slug} color={color} label={name} sizes="(min-width: 768px) 22vw, 45vw" className={`transition-[transform,opacity] duration-300 group-hover/card:scale-[1.03] ${hasBack ? "[@media(hover:hover)]:group-hover/card:opacity-0" : ""}`} />
          {hasBack && (
            <span aria-hidden="true" className="absolute inset-0 flex justify-center px-[10%] pt-6 pb-4 opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover/card:opacity-100">
              <ProductImage slug={p.slug} color={color} view="back" label="" sizes="(min-width: 768px) 22vw, 45vw" className="scale-[1.03]" />
            </span>
          )}
        </a>
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex gap-1.5">
          {out ? (
            <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-br-ink shadow-[inset_0_0_0_1px_#111]">{t.home.soldOut}</span>
          ) : (
            badge && <span className="rounded-full bg-br-ink px-2 py-0.5 text-[11px] text-br-bg">{badge}</span>
          )}
          {sale > 0 && !out && <span className="rounded-full bg-[#B3261E] px-2 py-0.5 text-[11px] text-white">−{sale} %</span>}
          {hasBack && <span className="rounded-full bg-white/85 px-2 py-0.5 text-[11px] text-br-mute max-md:hidden opacity-0 transition-opacity group-hover/card:opacity-100">{t.product.view.back}</span>}
        </div>
        {/* Quick add */}
        <button
          type="button"
          aria-expanded={quick}
          aria-label={t.home.quickAdd(name)}
          onClick={() => setQuick((v) => !v)}
          className="absolute right-2 bottom-2 z-[2] grid size-10 place-items-center rounded-full bg-white text-br-ink shadow-[0_2px_8px_rgba(0,0,0,.12)] transition-transform active:scale-95 [@media(hover:hover)]:hidden"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={quick ? "M6 6l12 12M18 6 6 18" : "M12 5v14M5 12h14"} />
          </svg>
        </button>
        <div
          className={`absolute inset-x-2 bottom-2 z-[1] rounded-lg bg-white/95 p-2 shadow-[0_6px_18px_rgba(0,0,0,.12)] backdrop-blur transition-[opacity,transform] duration-200 ${quick ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"} [@media(hover:hover)]:group-hover/card:pointer-events-auto [@media(hover:hover)]:group-hover/card:translate-y-0 [@media(hover:hover)]:group-hover/card:opacity-100 [@media(hover:hover)]:focus-within:pointer-events-auto [@media(hover:hover)]:focus-within:translate-y-0 [@media(hover:hover)]:focus-within:opacity-100 max-md:bottom-14`}
        >
          <p className="m-0 mb-1.5 text-center text-[10px] tracking-[0.12em] text-br-mute uppercase" aria-live="polite">
            {added ? t.home.quickAdded(added) : t.home.quickTitle}
          </p>
          <div className="flex flex-wrap justify-center gap-1">
            {p.sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                tabIndex={quick ? 0 : undefined}
                disabled={soldOut(p.slug, color, sz)}
                onClick={() => quickAdd(sz)}
                aria-label={t.home.quickSize(sz, name)}
                className={`min-h-8 min-w-9 rounded-full px-2 text-xs transition-colors disabled:bg-transparent disabled:text-[#B5B5B0] disabled:line-through ${added === sz ? "bg-br-ink text-br-bg" : "bg-[#EFEFEC] hover:bg-br-ink hover:text-br-bg"}`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-0.5 text-[13px]">
        {p.brand && <span className="text-[11px] tracking-[0.1em] text-br-mute uppercase">{p.brand}</span>}
        <a href={href} className="no-underline hover:underline hover:underline-offset-2">
          {p.colorInName ? p.name : name}
        </a>
        <span className="flex flex-col items-start gap-0.5 text-[#555] md:flex-row md:items-center md:justify-between md:gap-2">
          <span>
            {sale > 0 && basePriceOf(p) !== null && <s className="mr-1.5 text-br-mute">{formatPrice(basePriceOf(p))}</s>}
            <span className={sale > 0 ? "text-[#B3261E]" : undefined}>{formatPrice(priceOf(p))}</span>
          </span>
          {p.colors.length > 1 && (
            <span role="radiogroup" aria-label={t.home.colors(p.colors.length)} className="-ml-2 flex items-center md:-mr-1.5 md:ml-0">
              {p.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={c === color}
                  aria-label={COLORS[c].fr}
                  onClick={() => setColor(c)}
                  onMouseEnter={() => setColor(c)}
                  className="grid size-7 place-items-center"
                >
                  <span
                    className={`block size-3 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)] transition-shadow ${c === color ? "outline outline-1 outline-offset-2 outline-br-ink" : ""}`}
                    style={{ background: COLORS[c].hex }}
                  />
                </button>
              ))}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

export function Arrivals() {
  const { t } = useShop();
  const items = PRODUCTS.filter((p) => p.isNew);
  return (
    <section id="arrivages" className="mx-auto max-w-[1360px] scroll-mt-28 px-5 pt-14 md:scroll-mt-4 md:px-10 md:pt-20" aria-labelledby="mg-new">
      <div className="flex items-end justify-between gap-4">
        <h2 id="mg-new" className="m-0 font-br-logo text-[30px] leading-[0.95] font-normal tracking-[-0.02em] uppercase md:text-[44px]">
          {t.home.arrivals}
        </h2>
        <a href="#catalogue" className="inline-flex min-h-11 shrink-0 items-center text-[11px] tracking-[0.2em] uppercase underline underline-offset-4">
          {t.home.viewAll}
        </a>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {items.map((p) => (
          <Card key={p.slug} p={p} badge={t.home.new} />
        ))}
      </div>
    </section>
  );
}

function Chip({ on, onClick, children, count }: { on: boolean; onClick: () => void; children: React.ReactNode; count?: number }) {
  const empty = count === 0 && !on;
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={empty}
      onClick={onClick}
      className={`disabled:cursor-default disabled:opacity-40 inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs transition-colors ${on ? "border-br-ink bg-br-ink text-br-bg" : "border-[#D6D6D2] bg-white text-br-ink hover:border-br-ink"}`}
    >
      {children}
      {count !== undefined && <span className={`text-[10px] tabular-nums ${on ? "text-br-bg/70" : "text-br-mute"}`}>{count}</span>}
    </button>
  );
}

type Sort = "new" | "az";

export function Catalog() {
  const { t, ver } = useShop();
  const [cat, setCat] = useState<Category | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [sort, setSort] = useState<Sort>("new");
  const [more, setMore] = useState(false);
  useEffect(() => {
    const on = (e: Event) => {
      setCat((e as CustomEvent<Category>).detail);
      setBrand(null);
      setSize(null);
    };
    window.addEventListener(CATEGORY_EVENT, on);
    return () => window.removeEventListener(CATEGORY_EVENT, on);
  }, []);
  const match = (p: Product, c = cat, b = brand, sz = size) => (!c || p.category === c) && (!b || p.brand === b) && (!sz || p.sizes.includes(sz));
  // Sizes offered by the products of the chosen category
  const sizes = ALL_SIZES.filter((sz) => PRODUCTS.some((p) => (!cat || p.category === cat) && p.sizes.includes(sz)));
  const items = useMemo(() => {
    const list = PRODUCTS.filter((p) => match(p));
    return sort === "az" ? [...list].sort((x, y) => x.name.localeCompare(y.name, "fr")) : [...list].sort((x, y) => Number(!!y.isNew) - Number(!!x.isNew));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, brand, size, sort, ver]);
  const extra = (brand ? 1 : 0) + (size ? 1 : 0);
  const any = cat || brand || size;
  const reset = () => {
    setCat(null);
    setBrand(null);
    setSize(null);
  };
  const row = "br-scroll -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [&>*]:shrink-0";
  const label = "w-[72px] text-[11px] tracking-[0.12em] text-br-mute uppercase md:w-20";

  return (
    <section id="catalogue" className="mx-auto max-w-[1360px] scroll-mt-28 px-5 pt-16 md:scroll-mt-4 md:px-10 md:pt-24" aria-labelledby="mg-cat">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="mg-cat" className="m-0 font-br-logo text-[30px] leading-[0.95] font-normal tracking-[-0.02em] uppercase md:text-[44px]">
            {t.home.catalog}
          </h2>
          <p className="m-0 mt-1 text-xs text-br-mute" aria-live="polite">
            {t.home.results(items.length)}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs text-br-mute">
          {t.home.sort}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="min-h-10 rounded-full border border-[#D6D6D2] bg-white px-3 text-xs text-br-ink"
          >
            <option value="new">{t.home.sortNew}</option>
            <option value="az">{t.home.sortAz}</option>
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-3 border-y border-br-line py-4" role="group" aria-label={t.home.filters}>
        <div className={row}>
          <span className={label}>{t.home.category}</span>
          <Chip on={!cat} onClick={() => setCat(null)}>
            {t.home.all}
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              on={cat === c}
              count={PRODUCTS.filter((p) => match(p, c)).length}
              onClick={() => {
                setCat(cat === c ? null : c);
                setSize(null);
              }}
            >
              {CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>
        {/* Phones: brand and size behind "Plus de filtres" */}
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((v) => !v)}
          className="flex min-h-10 items-center justify-between text-xs md:hidden"
        >
          <span className="tracking-[0.08em] uppercase">
            {t.home.moreFilters}
            {extra > 0 && <span className="ml-2 rounded-full bg-br-ink px-1.5 py-0.5 text-[10px] text-br-bg">{extra}</span>}
          </span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`transition-transform ${more ? "rotate-180" : ""}`}>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <div className={`grid gap-3 ${more ? "" : "max-md:hidden"}`}>
          {BRANDS.length > 0 && (
            <div className={row}>
              <span className={label}>{t.home.brand}</span>
              <Chip on={!brand} onClick={() => setBrand(null)}>
                {t.home.all}
              </Chip>
              {BRANDS.map((b) => (
                <Chip key={b} on={brand === b} count={PRODUCTS.filter((p) => match(p, cat, b)).length} onClick={() => setBrand(brand === b ? null : b)}>
                  {b}
                </Chip>
              ))}
            </div>
          )}
          <div className={row}>
            <span className={label}>{t.home.size}</span>
            {sizes.map((sz) => (
              <Chip key={sz} on={size === sz} onClick={() => setSize(size === sz ? null : sz)}>
                {sz}
              </Chip>
            ))}
          </div>
        </div>
        {any && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-br-mute">{t.home.active}</span>
            {[
              cat && { k: "c", label: CATEGORY_LABEL[cat], off: () => setCat(null) },
              brand && { k: "b", label: brand, off: () => setBrand(null) },
              size && { k: "s", label: `${t.home.size} ${size}`, off: () => setSize(null) },
            ]
              .filter((x): x is { k: string; label: string; off: () => void } => !!x)
              .map((f) => (
                <button key={f.k} type="button" onClick={f.off} aria-label={t.home.removeFilter(f.label)} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-[#EDEDEA] px-3 hover:bg-[#E2E2DE]">
                  {f.label}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            <button type="button" onClick={reset} className="min-h-8 text-br-mute underline underline-offset-2 md:ml-auto">
              {t.home.reset}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-14 text-center">
          <p className="m-0 text-br-mute">{t.home.noResult}</p>
          <button type="button" onClick={reset} className="mt-4 inline-flex min-h-11 items-center rounded-full border border-br-ink px-5 text-xs">
            {t.home.reset}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
          {items.map((p) => (
            <Card key={p.slug} p={p} badge={p.isNew ? t.home.new : undefined} />
          ))}
        </div>
      )}
    </section>
  );
}

export function FittingTeaser() {
  const { t } = useShop();
  return (
    <section className="mt-16 bg-br-ink text-white md:mt-24">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-end justify-between gap-6 px-5 py-12 md:px-10 md:py-16">
        <div>
          <p className="m-0 mb-3 text-[10px] tracking-[0.24em] text-white/60 uppercase md:text-[11px]">{t.home.fittingKick}</p>
          <h2 className="m-0 max-w-[820px] font-br-logo text-[clamp(30px,5vw,64px)] leading-[0.95] font-normal tracking-[-0.03em] uppercase">{t.home.fittingTitle}</h2>
        </div>
        <Link href={`${BASE}/cabine`} className="inline-flex min-h-12 items-center bg-white px-6 text-[11px] font-medium tracking-[0.2em] text-br-ink uppercase no-underline hover:bg-[#ddd] hover:text-br-ink">
          {t.home.fittingCta} <span aria-hidden="true" className="ml-2">→</span>
        </Link>
      </div>
    </section>
  );
}

/** Instagram: square tiles from the product photos, link to the account (TODO in shop.ts: disabled until filled). */
export function Instagram() {
  const { t } = useShop();
  const url = SITE.instagramUrl || null;
  const handle = SITE.instagramHandle;
  const account = handle || shopName();
  return (
    <section id="instagram" className="mx-auto max-w-[1360px] pt-16 pb-14 md:px-10 md:pt-24" aria-labelledby="mg-insta">
      <div className="flex flex-wrap items-end justify-between gap-5 px-5 md:px-0">
        <div className="flex items-center gap-4">
          <Avatar size="lg" />
          <div>
            <p className="m-0 mb-1 text-xs tracking-[0.12em] text-br-mute uppercase">{t.home.instaKick}</p>
            <h2 id="mg-insta" className="m-0 font-br-logo text-[30px] leading-[0.95] font-normal tracking-[-0.02em] uppercase md:text-[44px]">
              {t.home.instaTitle}
            </h2>
            <p className="m-0 mt-1.5 max-w-[420px] text-[13px] text-br-mute">{t.home.instaText}</p>
          </div>
        </div>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 bg-br-ink px-5 text-[11px] font-medium tracking-[0.16em] text-br-bg uppercase no-underline hover:bg-[#333] hover:text-br-bg">
            <InstaIcon /> {t.home.instaCta(handle)}
          </a>
        ) : handle ? (
          // Fictional shop: the handle, without a link
          <span className="inline-flex min-h-12 items-center gap-2 border border-br-ink px-5 text-[11px] font-medium tracking-[0.16em] text-br-ink uppercase">
            <InstaIcon /> @{handle}
          </span>
        ) : null}
      </div>
      <ul className="br-scroll m-0 mt-8 flex snap-x snap-mandatory list-none gap-4 overflow-x-auto px-5 pb-3 md:grid md:snap-none md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
        {INSTA_POSTS.map((post, i) => (
          <li key={post.image} className="w-[80vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none">
            <InstaPostCard post={post} account={account} eager={i < 4} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Round avatar with the story ring, shop logo inside. */
function Avatar({ size = "sm" }: { size?: "sm" | "lg" }) {
  const box = size === "lg" ? "size-16 md:size-[72px] p-[3px]" : "size-9 p-[2px]";
  return (
    <span aria-hidden="true" className={`inline-grid shrink-0 rounded-full bg-[conic-gradient(from_200deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5,#FEDA75)] ${box}`}>
      <span className="grid place-items-center overflow-hidden rounded-full border-2 border-white bg-white">
        {SITE.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={SITE.logo} alt="" className="w-[78%]" />
        ) : (
          <span className="font-br-logo text-[10px]">{shopName().slice(0, 3)}</span>
        )}
      </span>
    </span>
  );
}

/** Muted reel: plays only while on screen; with reduced motion it stays on the poster. */
function ReelVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" className="absolute inset-0 size-full object-cover" />;
}

function InstaPostCard({ post, account, eager }: { post: InstaPost; account: string; eager: boolean }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const product = post.slug ? productBySlug(post.slug) : null;
  const name = product && post.color ? displayName(product, post.color) : "";
  const reelUrl = post.reel ? `https://www.instagram.com/reel/${post.reel}/` : null;
  const href = product && post.slug ? productHref(post.slug, post.color) : (reelUrl ?? productHref(""));
  const external = !product && !!reelUrl;
  const Media = external ? "a" : Link;
  const mediaProps = external ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
  const icon = "inline-grid size-10 place-items-center rounded-full text-br-ink transition-transform active:scale-90";
  return (
    <article className="overflow-hidden rounded-lg border border-[#DBDBDB] bg-white text-[#0A0A0A]">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Avatar />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="m-0 truncate text-[13px] font-semibold">{account}</p>
          <p className="m-0 truncate text-[11px] text-[#737373]">Tanger, Maroc</p>
        </div>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="12" cy="12" r="1.6" />
          <circle cx="19" cy="12" r="1.6" />
        </svg>
      </div>
      {/* Photo / reel */}
      <Media {...mediaProps} aria-label={name ? `Voir ${name}` : "Voir le reel sur Instagram"} className="group relative block aspect-[4/5] overflow-hidden bg-[#EFEFEF]">
        {post.video ? (
          <ReelVideo src={post.video} poster={post.image} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt={name} loading={eager ? "eager" : "lazy"} decoding="async" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        )}
        {post.video && (
          // Reels icon, like on Instagram
          <svg className="absolute top-3 right-3 drop-shadow-[0_1px_2px_rgba(0,0,0,.5)]" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <path d="M3 8.5h18M8.5 3l3 5.5M14 3l3 5.5" />
            <path d="M10 12v5l4.2-2.5z" fill="#fff" stroke="none" />
          </svg>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {external ? "Voir sur Instagram ↗" : "Voir la pièce →"}
        </span>
      </Media>
      {/* Actions */}
      <div className="flex items-center px-1.5 pt-1">
        <button type="button" aria-pressed={liked} aria-label="J'aime" onClick={() => setLiked((v) => !v)} className={icon}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill={liked ? "#FF3040" : "none"} stroke={liked ? "#FF3040" : "currentColor"} strokeWidth="1.9" aria-hidden="true">
            <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.5 0 5.5 3.5 4.4 6.6-1.8 4.8-9.3 9.4-9.3 9.4z" strokeLinejoin="round" />
          </svg>
        </button>
        <Media {...mediaProps} aria-label={external ? "Commenter sur Instagram" : "Commenter, voir la pièce"} className={icon}>
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <path d="M20.7 16.6A9.5 9.5 0 1 0 17 20.3L21.5 21.5z" strokeLinejoin="round" />
          </svg>
        </Media>
        <span className={icon} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <path d="M22 3 9.2 10.1M22 3l-7 18-3.4-8.6L3 9z" strokeLinejoin="round" />
          </svg>
        </span>
        <button type="button" aria-pressed={saved} aria-label="Enregistrer" onClick={() => setSaved((v) => !v)} className={`${icon} ml-auto`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
            <path d="M19 21 12 15.8 5 21V3h14z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      {/* Caption */}
      <p className="m-0 px-3 pt-0.5 pb-3.5 text-[13px] leading-snug">
        <span className="font-semibold">{account}</span> {post.caption}
      </p>
    </article>
  );
}

function InstaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
