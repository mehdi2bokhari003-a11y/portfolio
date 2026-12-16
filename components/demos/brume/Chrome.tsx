"use client";
/** Shared chrome of the shop demo: banner, header (bag), rail, kraft price tag, footer. */
import Link from "next/link";
import { NovalineSignature } from "@/components/ui/NovalineSignature";
import { BASE } from "@/lib/demos/brume/url";
import { PORTFOLIO_URL, shopName, SITE } from "@/lib/demos/brume/shop";
import { useShop } from "./Shop";

export function BagIcon({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function BagButton() {
  const { t, count, openCart, pulse } = useShop();
  return (
    <button type="button" onClick={openCart} aria-label={t.cart.open(count)} className="relative grid size-11 place-items-center rounded-full hover:bg-br-card">
      <BagIcon />
      {count > 0 && (
        <span key={pulse} className="br-pop absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-br-ink px-1 text-xs leading-none text-br-bg">
          {count}
        </span>
      )}
    </button>
  );
}

export function Banner() {
  const { t } = useShop();
  return <div className="bg-br-ink px-4 py-2.5 text-center text-xs tracking-[0.04em] text-br-bg">{t.banner}</div>;
}

export function Logo({ size = "text-[20px] md:text-[26px]" }: { size?: string }) {
  const { t } = useShop();
  return (
    <a href={BASE} aria-label={t.nav.home} className={`inline-flex min-h-11 items-center font-br-logo tracking-[-0.02em] text-br-ink no-underline ${size}`}>
      {SITE.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SITE.logo} alt={shopName()} className="h-10 w-auto md:h-12" />
      ) : (
        shopName()
      )}
    </a>
  );
}

export function Header() {
  const { t } = useShop();
  const link = "inline-flex min-h-11 items-center px-2.5 text-xs tracking-[0.08em] uppercase no-underline";
  return (
    <>
      <Banner />
      {/* Phones: logo, bag and menu stay at the top while scrolling */}
      <div className="max-md:sticky max-md:top-0 max-md:z-20 max-md:bg-[rgba(246,245,241,.86)] max-md:backdrop-blur-md max-md:shadow-[0_1px_0_rgba(0,0,0,.06)]">
      <header className="mx-auto grid max-w-[1360px] grid-cols-[1fr_auto] items-center px-5 pt-1 md:grid-cols-3 md:px-10 md:pt-3.5">
        <nav aria-label="Menu" className="hidden md:flex">
          <a href={`${BASE}#arrivages`} className={`${link} pl-0`}>
            {t.nav.arrivals}
          </a>
          <a href={`${BASE}#catalogue`} className={link}>
            {t.nav.catalog}
          </a>
          <Link href={`${BASE}/cabine`} className={link}>
            {t.nav.fitting}
          </Link>
        </nav>
        <div className="md:text-center">
          <Logo />
        </div>
        <div className="flex items-center justify-end">
          <span className="mr-1 hidden text-xs md:inline">MAD</span>
          <BagButton />
        </div>
      </header>
      <nav aria-label="Menu" className="flex justify-center gap-5 md:hidden">
        <a href={`${BASE}#arrivages`} className="inline-flex min-h-10 items-center px-1 text-[11px] tracking-[0.12em] text-br-ink uppercase no-underline">
          {t.nav.arrivals}
        </a>
        <a href={`${BASE}#catalogue`} className="inline-flex min-h-10 items-center px-1 text-[11px] tracking-[0.12em] text-br-ink uppercase no-underline">
          {t.nav.catalog}
        </a>
        <Link href={`${BASE}/cabine`} className="inline-flex min-h-10 items-center px-1 text-[11px] tracking-[0.12em] text-br-ink uppercase no-underline">
          {t.nav.fitting}
        </Link>
      </nav>
      </div>
    </>
  );
}

export function SubHeader({ back }: { back: { href: string; label: string } }) {
  return (
    <>
      <Banner />
      <header className="mx-auto grid max-w-[1360px] grid-cols-[auto_1fr_auto] items-center gap-2 px-5 py-1.5 md:grid-cols-3 md:px-10 md:py-3.5 max-md:sticky max-md:top-0 max-md:z-20 max-md:bg-[rgba(246,245,241,.86)] max-md:backdrop-blur-md max-md:shadow-[0_1px_0_rgba(0,0,0,.06)]">
        <a href={back.href} aria-label={back.label} className="grid size-11 place-items-center rounded-full border border-[#DADAD6] no-underline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </a>
        <div className="text-center">
          <Logo />
        </div>
        <div className="flex items-center justify-end">
          <BagButton />
        </div>
      </header>
    </>
  );
}

export function Rail({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`} aria-hidden="true">
      <span className="h-[22px] w-2.5 rounded-[3px] bg-[#C8C8C6]" />
      <div className="h-1 flex-1 rounded bg-[linear-gradient(180deg,#E6E6E4,#A9A9A7)]" />
      <span className="h-[22px] w-2.5 rounded-[3px] bg-[#C8C8C6]" />
    </div>
  );
}

/** Metal hanger hook drawn above a photo on the rack. */
export function Hook() {
  return (
    <svg viewBox="0 0 40 30" className="mx-auto -mb-1 block h-[26px] w-[34px]" aria-hidden="true">
      <path d="M20 30 V17 a6 6 0 1 0 -6 -6" fill="none" stroke="#9C9C9C" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function KraftTag({ price, className = "" }: { price: string; className?: string }) {
  return (
    <div className={`pointer-events-none absolute flex origin-top -rotate-8 flex-col items-center ${className}`} aria-hidden="true">
      <div className="h-3.5 w-px bg-[#8A7A62]" />
      <div className="max-w-[78px] min-w-[46px] rounded-[2px] bg-br-kraft px-1.5 pt-2 pb-1.5 text-center text-br-kraft-ink shadow-[0_2px_3px_rgba(0,0,0,.12)]">
        <div className="mx-auto mb-1 size-1 rounded-full bg-br-bg" />
        <div className="text-[11px] leading-tight font-semibold">{price}</div>
      </div>
    </div>
  );
}

export function Footer() {
  const { t } = useShop();
  const name = shopName();
  return (
    <footer className="mx-auto max-w-[1360px] px-5 pb-16 md:px-10">
      {SITE.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={SITE.logo} alt="" aria-hidden="true" className="mx-auto block w-[min(86vw,760px)] select-none" />
      ) : (
        <div aria-hidden="true" className="text-center font-br-logo text-[clamp(44px,11vw,170px)] leading-[0.85] tracking-[-0.05em] break-words text-br-ink uppercase select-none">
          {name}
        </div>
      )}
      {(SITE.address || SITE.hours || SITE.phone) && (
        <div className="mt-8 grid gap-1 text-center text-xs leading-relaxed text-br-ink md:text-[13px]">
          {SITE.address && <p className="m-0">{SITE.address}</p>}
          {SITE.hours && <p className="m-0 text-br-mute">{SITE.hours}</p>}
          {SITE.phone && (
            <a href={`tel:${SITE.phone.replace(/[^0-9+]/g, "")}`} className="mx-auto">
              {SITE.phone}
            </a>
          )}
        </div>
      )}
      <div className="mt-6 text-center text-[13px] leading-relaxed tracking-[0.08em] text-br-mute uppercase">
        {SITE.instagramUrl && (
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="mb-2 inline-block text-br-ink">
            Instagram
          </a>
        )}
        <p className="m-0 text-br-ink">
          © {new Date().getFullYear()} <strong>{name}</strong> — {t.footer.rights}
        </p>
        <NovalineSignature label={t.footer.made} href={PORTFOLIO_URL} />
      </div>
    </footer>
  );
}
