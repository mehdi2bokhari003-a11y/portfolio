/**
 * Client reviews (section shown only when there is at least one).
 *
 * Only real words, sent by the client, with their agreement to show their name.
 * `text` keeps the client's own words in their language; write the other one as a faithful translation.
 *
 * Example:
 *   {
 *     name: "First name Last name",
 *     role: { en: "Owner, Business name", fr: "Gérant, Nom de l'entreprise" },
 *     text: { en: "…", fr: "…" },
 *     url: "https://…", // optional: the Google review or the client's website
 *   },
 */
import type { L } from "@/lib/lang";

export type Review = { name: string; role: L; text: L; url?: string };

export const reviews: Review[] = [];
