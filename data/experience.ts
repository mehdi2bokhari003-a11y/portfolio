/** Timeline, newest first. Mission descriptions are still TODO. */
import { TODO } from "@/lib/todo";

export type ExperienceItem = {
  organization: string;
  role: string;
  period: string;
  kind: "work" | "education";
  description: string;
};

export const experience: ExperienceItem[] = [
  {
    organization: "DATATIKA",
    role: "Final-year engineering project (PFE)",
    period: "2026",
    kind: "work",
    description: TODO,
  },
  {
    organization: "Golden Innovation",
    role: "Laravel developer intern",
    period: "2025",
    kind: "work",
    description: TODO,
  },
  {
    organization: "Motherson",
    role: "Python developer intern",
    period: "2024",
    kind: "work",
    description: TODO,
  },
  {
    organization: "ENSI Tanger",
    role: "State Engineer degree in Computer Science",
    period: "2021 — 2026",
    kind: "education",
    description: TODO,
  },
];
