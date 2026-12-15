/**
 * Information for the legal notice and the privacy policy (Moroccan law: law 09-08, CNDP).
 * TODO values are shown as "to be completed" and listed as warnings by `npm run build`.
 */
import type { L } from "@/lib/lang";
import { TODO, type Todo } from "@/lib/todo";

export const legal = {
  /** Hosting provider: name, address, website. */
  host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States — vercel.com",
  /** How long messages and contact details are kept, e.g. { en: "12 months after our last exchange", fr: "…" }. */
  dataRetention: TODO as L | Todo,
  updated: { en: "December 2026", fr: "Décembre 2026" },
};
