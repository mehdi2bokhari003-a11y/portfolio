/**
 * Frequently asked questions (FAQ section).
 * An answer still set to TODO is hidden on the site (and listed as a warning by `npm run build`).
 */
import { TODO } from "@/lib/todo";

export const faq: { q: string; a: string }[] = [
  {
    q: "How much does a website cost?",
    a: "A one-page website starts at 3,500 DH. For a full website or a redesign, the price depends on what you need: we set it together at a first meeting, before any commitment.",
  },
  {
    q: "How long does it take?",
    a: "It depends on the project. We agree on the timeline at the start, and I keep you updated at every step.",
  },
  {
    q: "I don't know anything about websites. Is that a problem?",
    a: "Not at all, that's my job. I explain everything simply, without jargon, and I take care of the technical side.",
  },
  {
    q: "Who takes care of hosting?",
    // Draft: "I can take care of it for you. If your website needs a database, its hosting is billed
    // yearly according to your needs." + what happens for a simple website (price, who pays the host).
    a: TODO,
  },
  {
    q: "Will I be able to update my website myself?",
    // Draft: "With the optional admin area, you can edit some content yourself. Otherwise, the monthly
    // care plan covers small changes." Confirm what you offer.
    a: TODO,
  },
  {
    q: "What happens after launch?",
    a: "I stay available. With the monthly care plan (300 DH/month), I take care of small changes, backups and monitoring of your website.",
  },
];
