/**
 * Credits of the StraitDrive demo: the photos (lib/demos/straitdrive/photos.ts), then the 3D
 * models, whose text is public/demos/straitdrive/models/CREDITS.txt, read at build time and shown
 * as is (links made clickable), so it can never drift from the file.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { PEXELS_LICENSE, PHOTO_CREDITS } from "@/lib/demos/straitdrive/photos";

export const metadata: Metadata = {
  title: "Crédits — StraitDrive",
  description: "Auteurs et licences des photos et des modèles 3D de la démo StraitDrive.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#FFF8F0" };

const URL_RE = /(https?:\/\/[^\s)]+)/g;

function Line({ text }: { text: string }) {
  return (
    <>
      {text.split(URL_RE).map((part, i) =>
        i % 2 ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-sd-accent-ink underline underline-offset-2">
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

export default function Credits() {
  const text = readFileSync(path.join(process.cwd(), "public/demos/straitdrive/models/CREDITS.txt"), "utf8");
  const blocks = text
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n\s*\n/)
    .map((b) => b.split("\n"));

  return (
    <main className="mx-auto max-w-3xl px-4 py-16 md:py-24">
      <Link href="/demos/straitdrive" className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
        ← StraitDrive
      </Link>
      <h1 className="mt-6 mb-0 font-sd-display text-4xl font-bold tracking-tight md:text-5xl">Crédits</h1>

      <h2 className="mt-10 mb-0 font-sd-display text-2xl font-bold">Photos</h2>
      <p className="mt-3 text-sd-mute">
        Photos libres de droits, usage commercial autorisé (
        <a href={PEXELS_LICENSE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          licence Pexels
        </a>
        ), recadrées. StraitDrive est une agence fictive : aucune ne montre une voiture de l&apos;agence.
      </p>
      <ul className="mt-6 flex list-none flex-col gap-3 p-0">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.file} className="flex items-center gap-4 rounded-[20px] bg-white p-3 shadow-[0_10px_30px_rgba(31,26,36,.06)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
            <img src={`/demos/straitdrive/photos/${c.file}-${c.file.startsWith("hero") ? 1280 : 480}.webp`} alt="" width={96} height={64} loading="lazy" className="h-16 w-24 shrink-0 rounded-xl object-cover" />
            <p className="m-0 text-[15px]">
              <b className="font-sd-display">{c.subject}</b>
              <br />
              <span className="text-sd-mute">
                Photo :{" "}
                <a href={c.authorUrl} target="_blank" rel="noopener noreferrer" className="text-sd-accent-ink underline underline-offset-2">
                  {c.author}
                </a>{" "}
                sur{" "}
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-sd-accent-ink underline underline-offset-2">
                  Pexels
                </a>
              </span>
            </p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 mb-0 font-sd-display text-2xl font-bold">Modèles 3D</h2>
      <p className="mt-3 text-sd-mute">
        Les modèles 3D de la démo viennent de Sketchfab. Leurs auteurs, sources et licences, tels qu&apos;indiqués dans le fichier{" "}
        <a href="/demos/straitdrive/models/CREDITS.txt" className="underline underline-offset-2">
          CREDITS.txt
        </a>{" "}
        :
      </p>
      <ul className="mt-8 flex list-none flex-col gap-4 p-0">
        {blocks.map((lines) => (
          <li key={lines[0]} className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(31,26,36,.06)]">
            <p className="m-0 font-sd-display text-lg font-bold">{lines[0]}</p>
            {lines.slice(1).map((l) => (
              <p key={l} className="m-0 mt-1.5 text-[15px] leading-relaxed text-sd-ink">
                <Line text={l} />
              </p>
            ))}
          </li>
        ))}
      </ul>
    </main>
  );
}
