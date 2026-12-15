import Link from "next/link";
import { site } from "@/data/site";
import { ui } from "@/data/ui";
import { type Lang, paths } from "@/lib/lang";

export function Footer({ lang }: { lang: Lang }) {
  const t = ui[lang].footer;
  return (
    <footer className="bg-cream px-5 pb-24 text-ink md:px-10 md:pb-8">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-3 border-t border-ink/15 pt-6 font-mono text-xs tracking-[0.1em] uppercase md:flex-row md:items-center md:justify-between md:pr-24">
        <p>
          © {new Date().getFullYear()} {site.brand} — {site.serviceArea[lang]}
        </p>
        <nav aria-label={t.label} className="flex gap-6">
          <Link href={paths.legal[lang]} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            {t.legal}
          </Link>
          <Link href={paths.privacy[lang]} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            {t.privacy}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
