"use client";
/** BRUME shared chrome: announcement bar, header (bag + FR/EN), rail, kraft price tag, footer. */
import Link from "next/link";
import { BASE } from "@/lib/demos/brume/url";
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
        <span
          key={pulse} // re-mounted on every add: the badge grows for a moment
          className="br-pop absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-br-ink px-1 text-xs leading-none text-br-bg"
        >
          {count}
        </span>
      )}
    </button>
  );
}

function LangButton() {
  const { t, toggleLang } = useShop();
  return (
    <button type="button" onClick={toggleLang} className="grid size-11 place-items-center rounded-full text-xs font-semibold tracking-wider hover:bg-br-card">
      {t.nav.switchTo}
      <span className="sr-only" lang={t.nav.switchTo.toLowerCase()}>
        , {t.nav.switchLabel}
      </span>
    </button>
  );
}

/** Shop announcement bar (delivery, cash on delivery). The demo credit is in the footer. */
export function Banner() {
  const { t } = useShop();
  return (
    <div className="br-banner flex min-h-9 items-center justify-center bg-br-ink px-4 text-center text-xs tracking-[0.04em] text-br-bg">
      <span className="py-2">{t.banner.text}</span>
    </div>
  );
}

export function Logo({ size = "text-[22px] md:text-[28px]" }: { size?: string }) {
  const { t } = useShop();
  return (
    <a href={BASE} aria-label={t.nav.home} className={`inline-flex min-h-11 items-center font-br-logo tracking-[-0.02em] text-br-ink no-underline ${size}`}>
      BRUME
    </a>
  );
}

/** Home header: nav · logo · MAD / FR-EN / bag. Phone: logo left, icons right, nav below. */
export function Header() {
  const { t } = useShop();
  const link = "inline-flex min-h-11 items-center px-2.5 text-xs tracking-[0.08em] uppercase no-underline";
  return (
    <>
      <Banner />
      <header className="mx-auto grid max-w-[1360px] grid-cols-[1fr_auto] items-center px-5 pt-2 md:grid-cols-3 md:px-10 md:pt-3.5">
        <nav aria-label="BRUME" className="hidden md:flex">
          <a href={`${BASE}#nouveautes`} className={`${link} pl-0`}>
            {t.nav.shop}
          </a>
          <Link href={`${BASE}/collection`} className={link}>
            {t.nav.collection}
          </Link>
          <a href={`${BASE}#a-propos`} className={link}>
            {t.nav.about}
          </a>
        </nav>
        <div className="md:text-center">
          <Logo />
        </div>
        <div className="flex items-center justify-end">
          <span className="mr-1 hidden text-xs md:inline">MAD</span>
          <LangButton />
          <BagButton />
        </div>
      </header>
      <nav aria-label="BRUME" className="flex justify-center gap-5 md:hidden">
        <Link href={`${BASE}/collection`} className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-xs tracking-[0.12em] text-br-ink uppercase no-underline">
          {t.nav.collection}
        </Link>
        <a href={`${BASE}#nouveautes`} className="inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-xs tracking-[0.12em] text-br-mute uppercase no-underline">
          {t.nav.shop}
        </a>
      </nav>
    </>
  );
}

/** Product / collection header: back (or menu) · logo · bag. */
export function SubHeader({ back }: { back: { href: string; label: string } }) {
  return (
    <>
      <Banner />
      <header className="mx-auto grid max-w-[1360px] grid-cols-3 items-center px-5 py-2 md:px-10 md:py-3.5">
        {/* Plain link: a full navigation, so the cross-document view transition can play */}
        <a href={back.href} aria-label={back.label} className="grid size-11 place-items-center rounded-full border border-[#DADAD6] no-underline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#111" strokeWidth="2" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </a>
        <div className="text-center">
          <Logo />
        </div>
        <div className="flex items-center justify-end">
          <LangButton />
          <BagButton />
        </div>
      </header>
    </>
  );
}

/** Metal rail with end caps. */
export function Rail({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center ${className}`} aria-hidden="true">
      <span className="h-[22px] w-2.5 rounded-[3px] bg-[#C8C8C6]" />
      <div className="h-1 flex-1 rounded bg-[linear-gradient(180deg,#E6E6E4,#A9A9A7)]" />
      <span className="h-[22px] w-2.5 rounded-[3px] bg-[#C8C8C6]" />
    </div>
  );
}

/** Kraft price tag hanging from the garment, tilted. */
export function KraftTag({ price, className = "" }: { price: string; className?: string }) {
  return (
    <div className={`pointer-events-none absolute flex origin-top -rotate-8 flex-col items-center ${className}`} aria-hidden="true">
      <div className="h-3.5 w-px bg-[#8A7A62]" />
      <div className="min-w-[46px] rounded-[2px] bg-br-kraft px-1.5 pt-2 pb-1.5 text-center text-br-kraft-ink shadow-[0_2px_3px_rgba(0,0,0,.12)]">
        <div className="mx-auto mb-1 size-1 rounded-full bg-br-bg" />
        <div className="text-xs font-semibold whitespace-nowrap">{price}</div>
      </div>
    </div>
  );
}

export function Footer() {
  const { t } = useShop();
  return (
    <footer id="a-propos" className="mx-auto max-w-[1360px] px-5 pb-7 md:px-10">
      <div aria-hidden="true" className="text-center font-br-logo text-[clamp(72px,21vw,300px)] leading-[0.8] tracking-[-0.05em] text-br-ink select-none">
        BRUME
      </div>
      <div className="mt-6 flex flex-wrap justify-between gap-4 text-xs text-br-mute">
        <span>{t.footer.rights}</span>
        <span className="flex flex-wrap items-center gap-x-5">
          <span>
            {t.footer.credit}{" "}
            <Link href="/" className="inline-flex min-h-11 min-w-11 items-center justify-center text-br-ink underline underline-offset-2">
              {t.footer.portfolio}
            </Link>
          </span>
          <Link href={`${BASE}/credits`} className="inline-flex min-h-11 items-center text-br-ink underline underline-offset-2">
            {t.footer.credits}
          </Link>
        </span>
      </div>
    </footer>
  );
}
