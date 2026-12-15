/**
 * The path, shown as a `git log` in the Experience section (recruiter view). Newest first.
 * Taken from the CV (public/cv/Mehdi-Bokhari-CV.pdf): keep both in step.
 *
 * message: the commit line (conventional-commit style).
 * diff:    what this step added (shown as green "+" lines).
 * In both languages: getExperience(lang).
 */
import { type L, type Lang, localize } from "@/lib/lang";

type CommitSource = {
  organization: string | L;
  role: L;
  /** Shown as the commit date. */
  period: string | L;
  kind: "work" | "freelance" | "education";
  message: string | L;
  diff: (string | L)[];
};

const source: CommitSource[] = [
  {
    organization: { en: "Wafa Assurance agency, Tangier", fr: "Agence Wafa Assurance, Tanger" },
    role: { en: "Full-stack developer (freelance)", fr: "Développeur full-stack (freelance)" },
    period: { en: "Jul 2026 — now", fr: "Juil. 2026 — aujourd'hui" },
    kind: "freelance",
    message: {
      en: "feat(insurance): ship a client & car-insurance contract tracker, used daily by the agency",
      fr: "feat(assurance): suivi des clients et des contrats auto, utilisé chaque jour par l'agence",
    },
    diff: [
      {
        en: "Excel import pipeline: real clients and contracts migrated to PostgreSQL",
        fr: "Import Excel : clients et contrats réels migrés vers PostgreSQL",
      },
      {
        en: "Operations report with automatic commission calculation",
        fr: "Rapport des opérations avec calcul automatique des commissions",
      },
      {
        en: "Deployed on Railway, Vercel and Supabase with a custom domain",
        fr: "Déployé sur Railway, Vercel et Supabase avec un nom de domaine",
      },
    ],
  },
  {
    organization: { en: "KINEDOC physiotherapy clinic, Tangier", fr: "Cabinet de kinésithérapie KINEDOC, Tanger" },
    role: { en: "Full-stack developer (freelance)", fr: "Développeur full-stack (freelance)" },
    period: { en: "Jun 2026 — now", fr: "Juin 2026 — aujourd'hui" },
    kind: "freelance",
    message: {
      en: "feat(clinic): public website + admin dashboard in one full-stack app",
      fr: "feat(cabinet): site public + tableau de bord dans une application full-stack",
    },
    diff: [
      "Next.js · NestJS · Prisma · PostgreSQL",
    ],
  },
  {
    organization: { en: "DATATIKA, Tangier", fr: "DATATIKA, Tanger" },
    role: { en: "Full-stack developer — final-year engineering project", fr: "Développeur full-stack — projet de fin d'études" },
    period: { en: "Mar 2026 — Jul 2026", fr: "Mars 2026 — juil. 2026" },
    kind: "work",
    message: {
      en: "feat(mes): real-time production management app, built alone from analysis to tests",
      fr: "feat(mes): gestion de production en temps réel, réalisée seul, de l'analyse aux tests",
    },
    diff: [
      {
        en: "Live sync with Socket.io: work-order progress, operator and workstation status, alerts",
        fr: "Temps réel avec Socket.io : avancement des ordres de fabrication, état des opérateurs et des postes, alertes",
      },
      {
        en: "Business logic: work-order lifecycle, breakdowns, routings, non-conformities",
        fr: "Logique métier : cycle des ordres de fabrication, pannes, gammes, non-conformités",
      },
      {
        en: "Shop-floor tablet view, KPI dashboard, CSV / PDF reports, role-based JWT auth",
        fr: "Vue tablette pour l'atelier, tableau de bord KPI, rapports CSV / PDF, accès JWT par rôle",
      },
    ],
  },
  {
    organization: "Northern Fighters Tangier",
    role: { en: "Full-stack developer (freelance)", fr: "Développeur full-stack (freelance)" },
    period: { en: "Mar 2026 — May 2026", fr: "Mars 2026 — mai 2026" },
    kind: "freelance",
    message: {
      en: "feat(club): website + back-office for a combat sports club",
      fr: "feat(club): site + espace admin pour un club de sports de combat",
    },
    diff: [
      {
        en: "Two Next.js apps on Supabase, deployed on Vercel with a custom domain",
        fr: "Deux applications Next.js sur Supabase, déployées sur Vercel avec un nom de domaine",
      },
    ],
  },
  {
    organization: "Golden Innovation",
    role: { en: "Laravel developer intern", fr: "Stagiaire développeur Laravel" },
    period: { en: "Jul 2025 — Aug 2025", fr: "Juil. 2025 — août 2025" },
    kind: "work",
    message: {
      en: "feat(erp): business management system for SOMAPROFIL",
      fr: "feat(erp): système de gestion commerciale pour SOMAPROFIL",
    },
    diff: [
      {
        en: "Clients, quotes, invoicing and statistics in Laravel",
        fr: "Clients, devis, facturation et statistiques avec Laravel",
      },
    ],
  },
  {
    organization: "Motherson",
    role: { en: "Python developer intern", fr: "Stagiaire développeur Python" },
    period: { en: "Jul 2024 — Aug 2024", fr: "Juil. 2024 — août 2024" },
    kind: "work",
    message: {
      en: "feat(tickets): automated ticket printing for the admin department",
      fr: "feat(tickets): impression automatique des tickets pour le service administratif",
    },
    diff: [
      {
        en: "Python, with a simple interface for non-technical users",
        fr: "Python, avec une interface simple pour des utilisateurs non techniques",
      },
    ],
  },
  {
    organization: "ENSI Tanger",
    role: { en: "State Engineer degree in Computer Science", fr: "Diplôme d'ingénieur d'État en informatique" },
    period: "2021 — 2026",
    kind: "education",
    message: {
      en: "merge: State Engineer in Computer Science",
      fr: "merge: ingénieur d'État en informatique",
    },
    diff: [
      {
        en: "Web and mobile development, software engineering, Scrum",
        fr: "Développement web et mobile, génie logiciel, Scrum",
      },
    ],
  },
  {
    organization: "Lycée Annour",
    role: { en: "Baccalaureate in physical sciences", fr: "Baccalauréat sciences physiques" },
    period: "2018 — 2021",
    kind: "education",
    message: "Initial commit",
    diff: [],
  },
];

/** A stable 7-character "commit hash" (derived from the English text: the same in both languages). */
function shortHash(text: string) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

export const getExperience = (lang: Lang) => {
  const en = localize(source, "en");
  return localize(source, lang).map((c, i) => ({ ...c, hash: shortHash(en[i].organization + en[i].period) }));
};
