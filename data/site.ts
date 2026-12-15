/**
 * Personal information and links.
 * Values written { en, fr } exist in both languages (see lib/lang.ts).
 */

export const site = {
  /** The studio name: shown in the menu, titles, footer and share image. */
  brand: "Novaline Studio",
  /** The person behind it (legal notice, structured data, "About"). */
  name: "Mehdi Bokhari Khomsi",
  shortName: "Mehdi Bokhari",
  role: { en: "Full-stack developer", fr: "Développeur full-stack" },
  degree: { en: "State Engineer in Computer Science", fr: "Ingénieur d'État en informatique" },
  school: "ENSI Tanger",
  graduationYear: 2026,
  /** Where I live: "About" (recruiter view) and the legal pages only, so that clients do not think I work in one city. */
  location: { en: "Tangier, Morocco", fr: "Tanger, Maroc" },
  /** Shown to clients (services, footer, structured data). */
  serviceArea: {
    en: "Anywhere in Morocco, and remotely",
    fr: "Partout au Maroc, et à distance",
  },
  /** Legal status, shown in the legal notice (no ICE yet). */
  legalStatus: { en: "Self-employed, registration in progress", fr: "Auto-entrepreneur, inscription en cours" },
  openToWork: true,
  email: "mehdibokhari1@outlook.com",
  /** WhatsApp number, international format without "+" or spaces. */
  whatsapp: "212608143788",
  /** Online booking link (e.g. cal.com). null = not available yet, hidden. */
  booking: null as string | null,

  // The site's own address comes from NEXT_PUBLIC_SITE_URL (see lib/siteUrl.ts and .env.example).

  links: {
    linkedin: "https://www.linkedin.com/in/mehdi-bokhari-khomsi-b9062b391",
  },

  /** The PDF goes in public/cv/Mehdi-Bokhari-CV.pdf. Until it exists, the "Download CV" button is hidden. */
  cv: "/cv/Mehdi-Bokhari-CV.pdf",

  seo: {
    en: {
      title: "Novaline Studio — Web developer in Morocco · Websites & web apps for businesses",
      description:
        "Website design in Morocco: State Engineer in Computer Science (ENSI Tanger, 2026), I build fast websites and web applications for businesses across Morocco. Free mockup, one-page sites from 3,500 DH.",
    },
    fr: {
      title: "Novaline Studio — Création de sites internet au Maroc",
      description:
        "Création de site internet au Maroc : ingénieur d'État en informatique (ENSI Tanger, 2026), je crée des sites et des applications web rapides pour les entreprises partout au Maroc. Maquette gratuite, site 1 page à partir de 3 500 DH.",
    },
  },
};
