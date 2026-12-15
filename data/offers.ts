/**
 * Freelance offers and prices (Moroccan dirhams), from the project brief, in both languages.
 * ⚠️ Every ✓ in the comparison table is a promise made to the client: check them.
 * The final price and timeline are always agreed with the client at a first meeting.
 */
import { type L, type Lang, localize } from "@/lib/lang";

type OfferSource = {
  id: "one-page" | "complete" | "redesign";
  name: L;
  description: L;
  priceLabel: L; // "From" / "Price"
  price: L;
  featured?: boolean;
  /** Pre-filled WhatsApp message. */
  whatsappMessage: L;
};

/** Cell: included, not included, or a short text (e.g. "Optional"). */
export type Cell = true | false | string;

const onQuote: L = { en: "On quote", fr: "Sur devis" };
const price: L = { en: "Price", fr: "Prix" };

const source = {
  offers: [
    {
      id: "one-page",
      name: { en: "One-page website", fr: "Site une page" },
      description: {
        en: "Everything that matters about your business, on one clear page.",
        fr: "L'essentiel de votre activité, sur une seule page claire.",
      },
      priceLabel: { en: "From", fr: "À partir de" },
      price: { en: "3,500 DH", fr: "3 500 DH" },
      whatsappMessage: { en: "Hello Mehdi, I'm interested in a one-page website.", fr: "Bonjour Mehdi, je suis intéressé(e) par un site une page." },
    },
    {
      id: "complete",
      name: { en: "Full website", fr: "Site complet" },
      description: {
        en: "Several pages and a quote request form, built around your business.",
        fr: "Plusieurs pages et un formulaire de demande de devis, pensés pour votre activité.",
      },
      priceLabel: price,
      price: onQuote,
      featured: true,
      whatsappMessage: { en: "Hello Mehdi, I'm interested in a full website.", fr: "Bonjour Mehdi, je suis intéressé(e) par un site complet." },
    },
    {
      id: "redesign",
      name: { en: "Redesign", fr: "Refonte" },
      description: {
        en: "Already have a website? I modernise it while keeping your address and your place on Google.",
        fr: "Vous avez déjà un site ? Je le modernise en gardant votre adresse et votre place sur Google.",
      },
      priceLabel: price,
      price: onQuote,
      whatsappMessage: {
        en: "Hello Mehdi, I already have a website and I'd like to modernise it.",
        fr: "Bonjour Mehdi, j'ai déjà un site internet et j'aimerais le moderniser.",
      },
    },
  ] as OfferSource[],

  /** One-page vs full website (the redesign starts from an existing site, so it varies). */
  comparison: [
    { label: { en: "Looks great on phones", fr: "Parfait sur téléphone" }, values: [true, true] },
    { label: { en: "WhatsApp button", fr: "Bouton WhatsApp" }, values: [true, true] },
    { label: { en: "Google Maps location", fr: "Plan Google Maps" }, values: [true, true] },
    { label: { en: "Basics to be found on Google", fr: "Les bases pour être trouvé sur Google" }, values: [true, true] },
    { label: { en: "Several pages", fr: "Plusieurs pages" }, values: [false, true] },
    { label: { en: "Quote request form", fr: "Formulaire de demande de devis" }, values: [false, true] },
    { label: { en: "Admin area to manage your content", fr: "Espace admin pour gérer votre contenu" }, values: [false, { en: "Optional", fr: "En option" }] },
    { label: { en: "Free mockup before we start", fr: "Maquette gratuite avant de commencer" }, values: [true, true] },
  ] as { label: L; values: [boolean | L, boolean | L] }[],

  maintenance: {
    title: { en: "Monthly care: from 300 DH/month", fr: "Suivi mensuel : à partir de 300 DH/mois" },
    text: { en: "Small changes, backups and monitoring of your website.", fr: "Petites modifications, sauvegardes et surveillance de votre site." },
  },

  hosting: {
    en: "Database hosting, only if your site needs one, is billed yearly according to your needs.",
    fr: "L'hébergement d'une base de données, seulement si votre site en a besoin, est facturé à l'année selon vos besoins.",
  },

  pricingNote: {
    en: "The final price and timeline are agreed together at a first meeting. The mockup is free: you pay nothing until you approve it.",
    fr: "Le prix final et le délai se décident ensemble lors d'un premier rendez-vous. La maquette est gratuite : vous ne payez rien tant que vous ne l'avez pas validée.",
  },

  /** How a project goes, step by step. */
  process: [
    {
      title: { en: "We talk", fr: "On discute" },
      text: {
        en: "A first meeting (or a WhatsApp call) to understand your business, your customers and what you need.",
        fr: "Un premier rendez-vous (ou un appel WhatsApp) pour comprendre votre activité, vos clients et vos besoins.",
      },
    },
    {
      title: { en: "Free mockup", fr: "Maquette gratuite" },
      text: {
        en: "I design a mockup of your website. You pay nothing until you approve it.",
        fr: "Je dessine une maquette de votre site. Vous ne payez rien tant que vous ne l'avez pas validée.",
      },
    },
    {
      title: { en: "Build", fr: "Création" },
      text: {
        en: "I build the website. We agree on the timeline together, and I keep you updated at every step.",
        fr: "Je développe le site. On fixe le délai ensemble, et je vous tiens au courant à chaque étape.",
      },
    },
    {
      title: { en: "Launch & follow-up", fr: "Mise en ligne et suivi" },
      text: {
        en: "Your website goes online. I stay available afterwards for changes and follow-up.",
        fr: "Votre site est en ligne. Je reste disponible ensuite pour les modifications et le suivi.",
      },
    },
  ] as { title: L; text: L }[],
};

/** Offers, comparison table, monthly care and process, in one language. */
export const getOffers = (lang: Lang) => localize(source, lang);
