/**
 * Photo credits page body, shared by the demos: one line per photo (subject, author, source,
 * licence, edits). Colours come from the demo through `className` (text colour inherited).
 */
import { LICENSE_URL, type PhotoCredit } from "@/lib/demos/credits";

type Props = {
  title: string;
  intro: string;
  credits: PhotoCredit[];
  back: { href: string; label: string };
  className?: string;
};

export function PhotoCredits({ title, intro, credits, back, className = "" }: Props) {
  const link = "underline underline-offset-4 hover:opacity-80";
  return (
    <main className={`min-h-svh px-5 py-12 md:px-10 ${className}`}>
      <div className="mx-auto max-w-3xl">
        <a href={back.href} className={`inline-flex min-h-11 items-center text-sm ${link}`}>
          {back.label}
        </a>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-prose opacity-80">{intro}</p>
        <ul className="mt-8 divide-y divide-current/15 border-y border-current/15">
          {credits.map((c) => (
            <li key={c.file} className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
              <div>
                <p className="m-0 font-bold">{c.subject}</p>
                <p className="m-0 text-sm opacity-80">
                  Photo :{" "}
                  <a className={link} href={c.authorUrl} target="_blank" rel="noopener noreferrer">
                    {c.author}
                  </a>{" "}
                  sur{" "}
                  <a className={link} href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.source}
                  </a>
                  {c.edits ? ` — ${c.edits}` : ""}
                </p>
              </div>
              <a className={`self-center text-sm ${link}`} href={LICENSE_URL[c.source]} target="_blank" rel="noopener noreferrer">
                Licence {c.source}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
