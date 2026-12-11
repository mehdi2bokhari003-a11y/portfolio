"use client";
/** Home sections after the rack: weekly arrivals, catalogue with filters (category, brand, size), fitting room teaser, Instagram. */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_SIZES, BRANDS, CATEGORIES, CATEGORY_LABEL, type Category, COLORS, displayName, priceOf, type Product, PRODUCTS, productBySlug, type Size } from "@/lib/demos/magasin/catalog";
import { INSTA_POSTS, type InstaPost } from "@/lib/demos/magasin/instagram";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, isSet, SHOP_LOGO, shopName } from "@/lib/demos/magasin/shop";
import { BASE, formatPrice, productHref } from "@/lib/demos/magasin/url";
import { ProductImage } from "./ProductImage";
import { useShop } from "./Shop";

function Card({ p, badge }: { p: Product; badge?: string }) {
  const { t } = useShop();
  const color = p.colors[0];
  const name = displayName(p, color);
  return (
    <a href={productHref(p.slug, color)} className="group flex flex-col gap-2.5 no-underline">
      <div className="relative flex justify-center rounded bg-br-card px-[10%] pt-6 pb-4 transition-colors group-hover:bg-[#E9E9E5]">
        {badge && <span className="absolute top-2.5 left-2.5 rounded-full bg-br-ink px-2 py-0.5 text-[11px] text-br-bg">{badge}</span>}
        <ProductImage slug={p.slug} color={color} label={name} sizes="(min-width: 768px) 22vw, 45vw" className="transition-transform duration-300 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-col gap-0.5 text-[13px]">
        {p.brand && <span className="text-[11px] tracking-[0.1em] text-br-mute uppercase">{p.brand}</span>}
        <span>{p.colorInName ? p.name : name}</span>
        <span className="flex items-center justify-between gap-2 text-[#555]">
          {formatPrice(priceOf(p))}
          {p.colors.length > 1 && (
            <span className="flex items-center gap-1" aria-label={t.home.colors(p.colors.length)}>
              {p.colors.map((c) => (
                <span key={c} aria-hidden="true" className="block size-2.5 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,.15)]" style={{ background: COLORS[c].hex }} />
              ))}
            </span>
          )}
        </span>
      </div>
    </a>
  );
}

export function Arrivals() {
  const { t } = useShop();
  const items = PRODUCTS.filter((p) => p.isNew);
  return (
    <section id="arrivages" className="mx-auto max-w-[1360px] scroll-mt-4 px-5 pt-16 md:px-10 md:pt-20" aria-labelledby="mg-new">
      <div className="flex items-baseline justify-between">
        <h2 id="mg-new" className="m-0 font-br-serif text-4xl font-normal md:text-[44px]">
          {t.home.arrivals}
        </h2>
        <a href="#catalogue" className="inline-flex min-h-11 items-center text-xs tracking-[0.08em] uppercase">
          {t.home.catalog}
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

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-10 rounded-full border px-3.5 text-xs transition-colors ${on ? "border-br-ink bg-br-ink text-br-bg" : "border-[#D6D6D2] bg-white text-br-ink hover:border-br-ink"}`}
    >
      {children}
    </button>
  );
}

export function Catalog() {
  const { t } = useShop();
  const [cat, setCat] = useState<Category | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  // Sizes offered by the products of the chosen category
  const sizes = ALL_SIZES.filter((s) => PRODUCTS.some((p) => (!cat || p.category === cat) && p.sizes.includes(s)));
  const items = useMemo(() => PRODUCTS.filter((p) => (!cat || p.category === cat) && (!brand || p.brand === brand) && (!size || p.sizes.includes(size))), [cat, brand, size]);
  const any = cat || brand || size;

  return (
    <section id="catalogue" className="mx-auto max-w-[1360px] scroll-mt-4 px-5 pt-16 md:px-10 md:pt-24" aria-labelledby="mg-cat">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="mg-cat" className="m-0 font-br-serif text-4xl font-normal md:text-[44px]">
          {t.home.catalog}
        </h2>
        <p className="m-0 text-xs text-br-mute" aria-live="polite">
          {t.home.results(items.length)}
        </p>
      </div>

      <div className="mt-5 grid gap-3 border-y border-br-line py-4" role="group" aria-label={t.home.filters}>
        <div className="br-scroll -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [&>*]:shrink-0">
          <span className="w-[72px] text-[11px] tracking-[0.12em] text-br-mute uppercase md:w-20">{t.home.category}</span>
          <Chip on={!cat} onClick={() => setCat(null)}>
            {t.home.all}
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              on={cat === c}
              onClick={() => {
                setCat(cat === c ? null : c);
                setSize(null);
              }}
            >
              {CATEGORY_LABEL[c]}
            </Chip>
          ))}
        </div>
        {BRANDS.length > 0 && (
          <div className="br-scroll -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [&>*]:shrink-0">
            <span className="w-[72px] text-[11px] tracking-[0.12em] text-br-mute uppercase md:w-20">{t.home.brand}</span>
            <Chip on={!brand} onClick={() => setBrand(null)}>
              {t.home.all}
            </Chip>
            {BRANDS.map((b) => (
              <Chip key={b} on={brand === b} onClick={() => setBrand(brand === b ? null : b)}>
                {b}
              </Chip>
            ))}
          </div>
        )}
        <div className="br-scroll -mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0 [&>*]:shrink-0">
          <span className="w-[72px] text-[11px] tracking-[0.12em] text-br-mute uppercase md:w-20">{t.home.size}</span>
          {sizes.map((s) => (
            <Chip key={s} on={size === s} onClick={() => setSize(size === s ? null : s)}>
              {s}
            </Chip>
          ))}
          {any && (
            <button
              type="button"
              onClick={() => {
                setCat(null);
                setBrand(null);
                setSize(null);
              }}
              className="min-h-10 text-xs text-br-mute underline underline-offset-2 md:ml-auto"
            >
              {t.home.reset}
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="m-0 py-12 text-center text-br-mute">{t.home.noResult}</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-4">
          {items.map((p) => (
            <Card key={p.slug} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}

export function FittingTeaser() {
  const { t } = useShop();
  return (
    <section className="mx-auto max-w-[1360px] px-5 pt-16 md:px-10 md:pt-24">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-md bg-br-bg-looks px-6 py-8 md:px-10">
        <div>
          <p className="m-0 mb-2 text-xs tracking-[0.12em] text-br-mute uppercase">{t.home.fittingKick}</p>
          <h2 className="m-0 font-br-serif text-3xl font-normal italic md:text-4xl">{t.home.fittingTitle}</h2>
        </div>
        <Link href={`${BASE}/cabine`} className="inline-flex min-h-12 items-center rounded-full bg-br-ink px-6 text-[13px] font-medium text-br-bg no-underline hover:text-br-bg">
          {t.home.fittingCta}
        </Link>
      </div>
    </section>
  );
}

/** Instagram: square tiles from the product photos, link to the account (TODO in shop.ts: disabled until filled). */
export function Instagram() {
  const { t } = useShop();
  const url = isSet(INSTAGRAM_URL) ? INSTAGRAM_URL : null;
  const handle = isSet(INSTAGRAM_HANDLE) ? INSTAGRAM_HANDLE : "";
  const account = handle || shopName();
  return (
    <section id="instagram" className="mx-auto max-w-[1360px] pt-16 pb-14 md:px-10 md:pt-24" aria-labelledby="mg-insta">
      <div className="flex flex-wrap items-end justify-between gap-5 px-5 md:px-0">
        <div className="flex items-center gap-4">
          <Avatar size="lg" />
          <div>
            <p className="m-0 mb-1 text-xs tracking-[0.12em] text-br-mute uppercase">{t.home.instaKick}</p>
            <h2 id="mg-insta" className="m-0 font-br-serif text-3xl font-normal md:text-4xl">
              {t.home.instaTitle}
            </h2>
            <p className="m-0 mt-1.5 max-w-[420px] text-[13px] text-br-mute">{t.home.instaText}</p>
          </div>
        </div>
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-br-ink px-5 text-[13px] font-medium text-br-bg no-underline">
            <InstaIcon /> {t.home.instaCta(handle)}
          </a>
        ) : (
          <span aria-disabled="true" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#CFCFCB] px-5 text-[13px] text-br-mute">
            <InstaIcon /> {t.home.instaCta(handle)}
          </span>
        )}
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

/** Round avatar with the story ring, BMH logo inside. */
function Avatar({ size = "sm" }: { size?: "sm" | "lg" }) {
  const box = size === "lg" ? "size-16 md:size-[72px] p-[3px]" : "size-9 p-[2px]";
  return (
    <span aria-hidden="true" className={`inline-grid shrink-0 rounded-full bg-[conic-gradient(from_200deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5,#FEDA75)] ${box}`}>
      <span className="grid place-items-center overflow-hidden rounded-full border-2 border-white bg-white">
        {isSet(SHOP_LOGO) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={SHOP_LOGO} alt="" className="w-[78%]" />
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
