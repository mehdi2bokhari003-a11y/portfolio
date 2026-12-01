/**
 * Freelance offers and prices (Moroccan dirhams), from the project brief.
 * ⚠️ Every ✓ in the comparison table is a promise made to the client: check them.
 * The final price and timeline are always agreed with the client at a first meeting.
 */
export type Offer = {
  id: "one-page" | "complete" | "redesign";
  name: string;
  description: string;
  priceLabel: string; // "From" / "Price"
  price: string;
  featured?: boolean;
  /** Pre-filled WhatsApp message. */
  whatsappMessage: string;
};

export const offers: Offer[] = [
  {
    id: "one-page",
    name: "One-page website",
    description: "Everything that matters about your business, on one clear page.",
    priceLabel: "From",
    price: "3,500 DH",
    whatsappMessage: "Hello Mehdi, I'm interested in a one-page website.",
  },
  {
    id: "complete",
    name: "Full website",
    description: "Several pages and a quote request form, built around your business.",
    priceLabel: "Price",
    price: "On quote",
    featured: true,
    whatsappMessage: "Hello Mehdi, I'm interested in a full website.",
  },
  {
    id: "redesign",
    name: "Redesign",
    description: "Already have a website? I modernise it while keeping your address and your place on Google.",
    priceLabel: "Price",
    price: "On quote",
    whatsappMessage: "Hello Mehdi, I already have a website and I'd like to modernise it.",
  },
];

/** Cell: included, not included, or a short text (e.g. "Optional"). */
export type Cell = true | false | string;

/** One-page vs full website (the redesign starts from an existing site, so it varies). */
export const comparison: { label: string; values: [Cell, Cell] }[] = [
  { label: "Looks great on phones", values: [true, true] },
  { label: "WhatsApp button", values: [true, true] },
  { label: "Google Maps location", values: [true, true] },
  { label: "Basics to be found on Google", values: [true, true] },
  { label: "Several pages", values: [false, true] },
  { label: "Quote request form", values: [false, true] },
  { label: "Admin area to manage your content", values: [false, "Optional"] },
  { label: "Free mockup before we start", values: [true, true] },
];

export const maintenance = {
  title: "Monthly care: 300 DH/month",
  text: "Small changes, backups and monitoring of your website.",
};

export const hosting = "Database hosting, only if your site needs one, is billed yearly according to your needs.";

export const pricingNote = "The final price and timeline are agreed together at a first meeting. The mockup is free: you pay nothing until you approve it.";

/** How a project goes, step by step. */
export const process = [
  { title: "We talk", text: "A first meeting (or a WhatsApp call) to understand your business, your customers and what you need." },
  { title: "Free mockup", text: "I design a mockup of your website. You pay nothing until you approve it." },
  { title: "Build", text: "I build the website. We agree on the timeline together, and I keep you updated at every step." },
  { title: "Launch & follow-up", text: "Your website goes online. I stay available afterwards for changes and follow-up." },
];
