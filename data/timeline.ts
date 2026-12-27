import { certifications, education, roles } from "@/data/experience";

export type MilestoneKind = "work" | "education" | "certification";
export type Milestone = {
  id: string;
  kind: MilestoneKind;
  title: string;
  place: string;
  period: string;
  /** Sort key, taken from the start of the period. */
  start: number;
  points?: string[];
  status?: string | null;
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "July 2026 – September 2026" → 2026.5. Reads the first year, and a month if there is one. */
function startOf(period: string): number {
  const first = period.split("–")[0].trim();
  const year = Number(first.match(/\d{4}/)?.[0] ?? 0);
  const month = MONTHS.findIndex((name) => first.startsWith(name));
  return year + (month < 0 ? 0 : month / 12);
}

/** Every dated fact from data/experience.ts, newest first. */
export const milestones: Milestone[] = [
  ...roles.map((role) => ({ id: `work-${role.company}`, kind: "work" as const, title: role.title, place: role.company, period: role.period, start: startOf(role.period), points: role.points })),
  ...education.map((item) => ({ id: `edu-${item.school}`, kind: "education" as const, title: item.credential, place: item.school, period: item.period, start: startOf(item.period), status: item.status })),
  ...certifications.map((item) => ({ id: `cert-${item.issuer}`, kind: "certification" as const, title: item.name, place: item.issuer, period: item.date, start: startOf(item.date) })),
]
  .map((item) => ({ ...item, id: item.id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "") }))
  .sort((a, b) => b.start - a.start);
