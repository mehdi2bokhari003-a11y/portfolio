import Link from "next/link";
import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="bg-cream px-5 pb-24 text-ink md:px-10 md:pb-8">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-3 border-t border-ink/15 pt-6 font-mono text-xs tracking-[0.1em] uppercase md:flex-row md:items-center md:justify-between md:pr-24">
        <p>
          © {new Date().getFullYear()} {site.brand} — {site.location}
        </p>
        <nav aria-label="Legal" className="flex gap-6">
          <Link href="/legal" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Legal notice
          </Link>
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Privacy policy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
