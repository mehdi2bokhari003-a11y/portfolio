/**
 * 3D credits of the StraitDrive demo: the text of public/demos/straitdrive/models/CREDITS.txt,
 * read at build time and shown as is (links made clickable), so it can never drift from the file.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata, Viewport } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Crédits 3D — StraitDrive",
  description: "Auteurs et licences des modèles 3D de la démo StraitDrive.",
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
      <h1 className="mt-6 mb-0 font-sd-display text-4xl font-bold tracking-tight md:text-5xl">Crédits 3D</h1>
      <p className="mt-4 text-sd-mute">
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
