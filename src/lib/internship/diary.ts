import { safeLink, type Todo } from "./rules.ts";

/**
 * The internship diary's rules, with no I/O (diary.test.ts): what an entry must hold, when the founder must approve it,
 * and which entries go into the Excel file. Limits are the ones on VTU's own diary form.
 */

export const LATE_AFTER_DAYS = 2;
export const KINDS = { work: "Worked", leave: "Leave", holiday: "Holiday" } as const;
export type Kind = keyof typeof KINDS;

/** Names seen in VTU's own skills list (checked December 2026). VTU accepts only names from that list. */
export const VTU_SKILLS = ["Digital Design", "Git", "GitHub", "React", "React.js", "React Native", "REST API", "API Testing", "Manual Testing", "Software Testing", "Automation Testing", "Digital Marketing", "FastAPI", "Python", "Machine learning"];

export interface DiaryInput {
  date: string;
  kind: Kind;
  hours: number;
  summary: string;
  links: string[];
  skills: string[];
  learnings: string;
  blockers: string;
}
export interface DiaryEntry extends DiaryInput {
  id: string;
  internshipId: string;
  /** saved by the intern | approved or sent back by the founder */
  status: "saved" | "approved" | "changes";
  /** written late, or sent back once: it stays out of the Excel file until the founder approves it */
  needsApproval: boolean;
  comment?: string;
  approvedBy?: string;
  downloadedAt?: string;
}

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(utc(v)) && new Date(utc(v)).toISOString().slice(0, 10) === v;

/** Keep only the entry's own fields, tidied. Leave and holidays hold nothing but the day and an optional note. */
export function cleanEntry(raw: Record<string, unknown>): { entry: DiaryInput; badLinks: string[] } {
  const text = (v: unknown) => s(v).replace(/\r\n?/g, "\n").trim();
  const kind = (Object.keys(KINDS) as Kind[]).find((k) => k === raw.kind) ?? "work";
  const links = (Array.isArray(raw.links) ? raw.links.map(s) : s(raw.links).split(/[\s,]+/)).map((l) => l.trim()).filter(Boolean);
  const skills = (Array.isArray(raw.skills) ? raw.skills.map(s) : s(raw.skills).split(",")).map((k) => k.replace(/[\s,]+/g, " ").trim()).filter(Boolean);
  const work = kind === "work";
  return {
    entry: {
      date: s(raw.date),
      kind,
      hours: work ? Number(raw.hours) : 0,
      summary: text(raw.summary),
      links: work ? [...new Set(links.map(safeLink).filter(Boolean))] : [],
      skills: work ? skills.filter((k, i) => skills.findIndex((x) => x.toLowerCase() === k.toLowerCase()) === i) : [],
      learnings: work ? text(raw.learnings) : "",
      blockers: work ? text(raw.blockers) : "",
    },
    badLinks: work ? links.filter((l) => !safeLink(l)) : [],
  };
}

/** Why an entry cannot be saved, or null when it can. `old` is the entry already there for that date. */
export function entryProblem(e: DiaryInput, dates: { start: string; end: string; today: string }, old?: Pick<DiaryEntry, "status"> | null): string | null {
  if (!isDate(e.date)) return "Choose a date.";
  if (e.date > dates.today) return "You can't write the diary for a day that hasn't come yet.";
  if (e.date < dates.start || e.date > dates.end) return "That date is outside your internship.";
  if (old?.status === "approved") return "This entry is approved, so it's locked. Ask the founder if it needs a change.";
  if (e.summary.length > 2000) return "The work summary is too long. VTU allows 2,000 characters.";
  if (e.kind !== "work") return null;
  if (!(e.hours >= 1 && e.hours <= 24) || !Number.isInteger(e.hours * 4)) return "Hours must be from 1 to 24, in steps of 0.25.";
  if (!e.summary) return "Write what you did.";
  if (!e.learnings) return "Write what you learned.";
  if (e.learnings.length > 2000) return "What you learned is too long. VTU allows 2,000 characters.";
  if (e.blockers.length > 1000) return "Problems is too long. VTU allows 1,000 characters.";
  if (!e.skills.length) return "Choose at least one skill.";
  if (e.skills.length > 20 || e.skills.some((k) => k.length > 60)) return "Use at most 20 skills, each a short name.";
  if (e.links.join(", ").length > 5000) return "There are too many links. VTU allows 5,000 characters.";
  return null;
}

/** Late, already late, or sent back before: the founder looks at it before it can be downloaded. */
export const needsApproval = (date: string, today: string, old?: Pick<DiaryEntry, "needsApproval" | "status"> | null) => (utc(today) - utc(date)) / DAY > LATE_AFTER_DAYS || !!old?.needsApproval || old?.status === "changes";

/** Whether an entry may go into the Excel file. */
export const isReady = (e: DiaryEntry) => e.kind === "work" && (e.status === "approved" || (e.status === "saved" && !e.needsApproval));

/** Entries for the file, oldest first: only the new ones, or every ready one between two dates. */
export function forDownload(entries: DiaryEntry[], want: { onlyNew?: boolean; from?: string; to?: string }): DiaryEntry[] {
  return entries
    .filter((e) => isReady(e) && (want.onlyNew ? !e.downloadedAt : (!want.from || e.date >= want.from) && (!want.to || e.date <= want.to)))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Monday to Saturday, from the first day to yesterday, with nothing written. */
export function missingDays(entries: Pick<DiaryEntry, "date">[], start: string, end: string, today: string): string[] {
  const have = new Set(entries.map((e) => e.date));
  const out: string[] = [];
  for (let t = utc(start); t < utc(today) && t <= utc(end); t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (new Date(t).getUTCDay() !== 0 && !have.has(d)) out.push(d);
  }
  return out;
}

const STEPS: Record<string, string> = { Started: "started it", "Pull request opened": "opened the pull request", "Handed in": "handed it in" };

/**
 * A first line for the summary from what HQ saw the intern do that day (India time). It is only a start: he corrects it,
 * and writes what he learned himself. Things other people did (approvals, merges) are left out.
 */
export function draftFor(date: string, todos: Todo[], name: string): { summary: string; links: string[] } {
  const lines: string[] = [];
  const links: string[] = [];
  for (const t of todos) {
    const events = (Array.isArray(t.devHistory) ? t.devHistory : []) as { at?: string; by?: string; action?: string }[];
    const did = events.filter((e) => s(e.by) === name && STEPS[s(e.action)] && e.at && new Date(Date.parse(e.at) + 330 * 60_000).toISOString().slice(0, 10) === date).map((e) => STEPS[s(e.action)]);
    if (!did.length) continue;
    lines.push(`${s(t.title).replace(/^[A-Z0-9]+-\d+:\s*/, "")}: ${[...new Set(did)].join(" and ")}.`);
    const url = safeLink(s((t.pr as { url?: string } | undefined)?.url) || s((t.handIn as { link?: string } | undefined)?.link));
    if (url) links.push(url);
  }
  return { summary: lines.join("\n"), links: [...new Set(links)] };
}
