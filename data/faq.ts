/**
 * Frequently asked questions (FAQ section), in both languages.
 * An answer still set to TODO is hidden on the site (and listed as a warning by `npm run build`).
 */
import type { L } from "@/lib/lang";
import { TODO, type Todo } from "@/lib/todo";

export const faq: { q: L; a: L | Todo }[] = [
  {
    q: { en: "How much does a website cost?", fr: "Combien coûte un site internet ?" },
    a: {
      en: "A one-page website starts at 3,500 DH. For a full website or a redesign, the price depends on what you need: we set it together at a first meeting, before any commitment.",
      fr: "Un site d'une page commence à 3 500 DH. Pour un site complet ou une refonte, le prix dépend de vos besoins : on le fixe ensemble lors d'un premier rendez-vous, avant tout engagement.",
    },
  },
  {
    q: { en: "How long does it take?", fr: "Combien de temps faut-il ?" },
    a: {
      en: "It depends on the project. We agree on the timeline at the start, and I keep you updated at every step.",
      fr: "Ça dépend du projet. On se met d'accord sur le délai au début, et je vous tiens au courant à chaque étape.",
    },
  },
  {
    q: { en: "I don't know anything about websites. Is that a problem?", fr: "Je n'y connais rien en sites internet. C'est un problème ?" },
    a: {
      en: "Not at all, that's my job. I explain everything simply, without jargon, and I take care of the technical side.",
      fr: "Pas du tout, c'est mon métier. J'explique tout simplement, sans jargon, et je m'occupe de la partie technique.",
    },
  },
  {
    q: { en: "Who takes care of hosting?", fr: "Qui s'occupe de l'hébergement ?" },
    // Draft: "I can take care of it for you. If your website needs a database, its hosting is billed
    // yearly according to your needs." + what happens for a simple website (price, who pays the host).
    a: TODO,
  },
  {
    q: { en: "Will I be able to update my website myself?", fr: "Est-ce que je pourrai modifier mon site moi-même ?" },
    // Draft: "With the optional admin area, you can edit some content yourself. Otherwise, the monthly
    // care plan covers small changes." Confirm what you offer.
    a: TODO,
  },
  {
    q: { en: "What happens after launch?", fr: "Que se passe-t-il après la mise en ligne ?" },
    a: {
      en: "I stay available. With the monthly care plan (from 300 DH/month), I take care of small changes, backups and monitoring of your website.",
      fr: "Je reste disponible. Avec le suivi mensuel (à partir de 300 DH/mois), je m'occupe des petites modifications, des sauvegardes et de la surveillance de votre site.",
    },
  },
];
