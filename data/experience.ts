/**
 * The path, shown as a `git log` in the Experience section (recruiter view). Newest first.
 * Taken from the CV (public/cv/Mehdi-Bokhari-CV.pdf): keep both in step.
 *
 * message: the commit line (conventional-commit style).
 * diff:    what this step added (shown as green "+" lines).
 */
export type Commit = {
  organization: string;
  role: string;
  /** Shown as the commit date. */
  period: string;
  kind: "work" | "freelance" | "education";
  message: string;
  diff: string[];
};

export const experience: Commit[] = [
  {
    organization: "Wafa Assurance agency, Tangier",
    role: "Full-stack developer (freelance)",
    period: "Jul 2026 — now",
    kind: "freelance",
    message: "feat(insurance): ship a client & car-insurance contract tracker, used daily by the agency",
    diff: [
      "Excel import pipeline: real clients and contracts migrated to PostgreSQL",
      "Operations report with automatic commission calculation",
      "Deployed on Railway, Vercel and Supabase with a custom domain",
    ],
  },
  {
    organization: "KINEDOC physiotherapy clinic, Tangier",
    role: "Full-stack developer (freelance)",
    period: "Jun 2026 — now",
    kind: "freelance",
    message: "feat(clinic): public website + admin dashboard in one full-stack app",
    diff: ["Next.js · NestJS · Prisma · PostgreSQL"],
  },
  {
    organization: "DATATIKA, Tangier",
    role: "Full-stack developer — final-year engineering project",
    period: "Mar 2026 — Jul 2026",
    kind: "work",
    message: "feat(mes): real-time production management app, built alone from analysis to tests",
    diff: [
      "Live sync with Socket.io: work-order progress, operator and workstation status, alerts",
      "Business logic: work-order lifecycle, breakdowns, routings, non-conformities",
      "Shop-floor tablet view, KPI dashboard, CSV / PDF reports, role-based JWT auth",
    ],
  },
  {
    organization: "Northern Fighters Tangier",
    role: "Full-stack developer (freelance)",
    period: "Mar 2026 — May 2026",
    kind: "freelance",
    message: "feat(club): website + back-office for a combat sports club",
    diff: ["Two Next.js apps on Supabase, deployed on Vercel with a custom domain"],
  },
  {
    organization: "Golden Innovation",
    role: "Laravel developer intern",
    period: "Jul 2025 — Aug 2025",
    kind: "work",
    message: "feat(erp): business management system for SOMAPROFIL",
    diff: ["Clients, quotes, invoicing and statistics in Laravel"],
  },
  {
    organization: "Motherson",
    role: "Python developer intern",
    period: "Jul 2024 — Aug 2024",
    kind: "work",
    message: "feat(tickets): automated ticket printing for the admin department",
    diff: ["Python, with a simple interface for non-technical users"],
  },
  {
    organization: "ENSI Tanger",
    role: "State Engineer degree in Computer Science",
    period: "2021 — 2026",
    kind: "education",
    message: "merge: State Engineer in Computer Science",
    diff: ["Web and mobile development, software engineering, Scrum"],
  },
  {
    organization: "Lycée Annour",
    role: "Baccalaureate in physical sciences",
    period: "2018 — 2021",
    kind: "education",
    message: "Initial commit",
    diff: [],
  },
];

/** A stable 7-character "commit hash" for each entry (derived from its text). */
export function shortHash(c: Commit) {
  let h = 2166136261;
  for (const ch of c.organization + c.period) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}
