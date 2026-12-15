/**
 * The two languages of the portfolio. Each one has its own address (English: "/", French: "/fr"),
 * rendered on the server: nothing flashes, nothing is stored, and Google indexes both.
 *
 * In data/, a translated value is written { en: …, fr: … }; localize() keeps one language.
 */
export type Lang = "en" | "fr";
/** A value written in both languages. */
export type L<T = string> = { en: T; fr: T };

/** T with every { en, fr } replaced by the value in one language. */
export type Localized<T> = T extends { en: infer E; fr: unknown }
  ? E
  : T extends readonly (infer I)[]
    ? Localized<I>[]
    : T extends object
      ? { [K in keyof T]: Localized<T[K]> }
      : T;

export function localize<T>(value: T, lang: Lang): Localized<T> {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === "object") {
      if ("en" in v && "fr" in v) return v[lang];
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    }
    return v;
  };
  return walk(value) as Localized<T>;
}

/** The address of each page, in each language. */
export const paths = {
  home: { en: "/", fr: "/fr" },
  legal: { en: "/legal", fr: "/fr/mentions-legales" },
  privacy: { en: "/privacy", fr: "/fr/confidentialite" },
} satisfies Record<string, L>;

/** The same page in the other language. */
export function translatedPath(pathname: string, to: Lang) {
  const path = pathname.replace(/(.)\/$/, "$1");
  const page = Object.values(paths).find((p) => p.en === path || p.fr === path);
  return (page ?? paths.home)[to];
}
