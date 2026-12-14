/**
 * Personal information and links.
 * Everything marked TODO is hidden on the site and listed by `npm run build` until filled in.
 */
import { TODO } from "@/lib/todo";

export const site = {
  /** The studio name: shown in the menu, titles, footer and share image. */
  brand: "Novaline Studio",
  /** The person behind it (legal notice, structured data, "About"). */
  name: "Mehdi Bokhari Khomsi",
  shortName: "Mehdi Bokhari",
  role: "Full-stack developer",
  degree: "State Engineer in Computer Science",
  school: "ENSI Tanger",
  graduationYear: 2026,
  location: "Tangier, Morocco",
  /** Shown to clients (services, footer, structured data). */
  serviceArea: "Tangier, Tetouan, M'diq, Asilah — and remotely across Morocco",
  /** Legal status, shown in the legal notice (no ICE yet). */
  legalStatus: "Self-employed, registration in progress",
  openToWork: true,
  email: "mehdi.bokhari.dev@gmail.com",
  /** WhatsApp number, international format without "+" or spaces. */
  whatsapp: "212608143788",
  /** Online booking link (e.g. cal.com). null = not available yet, hidden. */
  booking: null as string | null,

  // The site's own address comes from NEXT_PUBLIC_SITE_URL (see lib/siteUrl.ts and .env.example).

  links: {
    github: TODO, // e.g. "https://github.com/your-username"
    linkedin: "https://www.linkedin.com/in/mehdi-bokhari-khomsi-b9062b391",
  },

  /** The PDF goes in public/cv/Mehdi-Bokhari-CV.pdf. Until it exists, the "Download CV" button is hidden. */
  cv: "/cv/Mehdi-Bokhari-CV.pdf",

  seo: {
    title: "Novaline Studio — Web developer in Tangier · Websites & web apps for businesses",
    description:
      "Website design in Tangier: State Engineer in Computer Science (ENSI Tanger, 2026), I build fast websites and web applications for businesses in Tangier and across Morocco. Free mockup, one-page sites from 3,500 DH.",
    /** French version, exposed as the fr_MA Open Graph alternate. */
    titleFr: "Novaline Studio — Création de sites internet à Tanger",
    descriptionFr:
      "Création site internet Tanger : ingénieur d'État en informatique (ENSI Tanger, 2026), je crée des sites et des applications web rapides pour les entreprises de Tanger et du Maroc. Maquette gratuite, site 1 page à partir de 3 500 DH.",
  },
};
