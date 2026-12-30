/**
 * The rules of a project internship, with no I/O, so they can be tested (rules.test.ts): working days, which stage and
 * to-do is current, and what an intern may do with a to-do.
 */
import type { StageReview } from "./review.ts";

export interface Stage {
  n: number;
  title: string;
  /** what the studio gets out of it, and the new skill it teaches */
  outcome?: string;
  skill?: string;
  from: string;
  to: string;
  reviewDate?: string;
  /** the HQ project that holds its to-dos and repository */
  projectId: string;
  /** a stage without code (e.g. the final week): its to-dos are handed in with a link instead of a pull request */
  noRepo?: boolean;
  /** the founder opens each stage; its to-dos can be started only then */
  open?: boolean;
  openedAt?: string;
  /** the founder's monthly review (review.ts) */
  review?: StageReview;
}

/** A to-do as the rules need it. */
export interface Todo {
  internshipId?: unknown;
  assigneeId?: unknown;
  projectId?: unknown;
  devStatus?: unknown;
  startedAt?: unknown;
  /** handed in with a link and a note, not a pull request */
  plain?: unknown;
  [key: string]: unknown;
}

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const DAY = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Monday to Saturday from `from` to `to`, both included. Holidays and leave are not taken off. */
export function workingDays(from: string, to: string): number {
  let n = 0;
  for (let t = utc(from); t <= utc(to); t += DAY) if (new Date(t).getUTCDay() !== 0) n++;
  return n;
}

/** "Day 9 of 103" for a date; day 0 before it starts, and never past the last day. */
export function dayOf(start: string, end: string, today: string) {
  const total = workingDays(start, end);
  if (today < start) return { day: 0, total };
  return { day: workingDays(start, today > end ? end : today), total };
}

/** Today's date in India, whatever the server's clock is set to. */
export const todayInIndia = (now = new Date()) => new Date(now.getTime() + 330 * 60_000).toISOString().slice(0, 10);

export const isDone = (t: Todo) => ["merged", "closed"].includes(s(t.devStatus));

/** Why a to-do cannot be started, or null when it can. */
export function startProblem(t: Todo | null | undefined, me: string, stage: Stage | undefined): string | null {
  if (!t || !s(t.internshipId) || !me || s(t.assigneeId) !== me) return "That to-do isn't yours.";
  if (!stage?.open) return "This project isn't open yet. The founder opens it after the previous review.";
  if (isDone(t)) return "That to-do is already finished.";
  if (s(t.startedAt)) return "You have already started this one.";
  return null;
}

/** Why a to-do cannot be handed in without a pull request, or null when it can. */
export function handInProblem(t: Todo | null | undefined, me: string, stage: Stage | undefined, note: string): string | null {
  if (!t || !s(t.internshipId) || !me || s(t.assigneeId) !== me) return "That to-do isn't yours.";
  if (t.plain !== true) return "This one is handed in with a pull request.";
  if (!stage?.open) return "This project isn't open yet.";
  if (isDone(t)) return "That to-do is already finished.";
  if (!s(t.startedAt)) return "Press Start first.";
  if (!note.trim()) return "Write one line about what you did.";
  return null;
}

/** A GitHub username, or null when it can't be one (letters, digits and single hyphens, 39 at most). */
export function githubLogin(input: string): string | null {
  const v = input.trim().replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/^@/, "").replace(/\/+$/, "");
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(v) ? v : null;
}

/** Only http(s) links are kept: they are shown as links to the founder. */
export function safeLink(input: string): string {
  const v = input.trim();
  if (!v) return "";
  try {
    const u = new URL(v);
    return ["http:", "https:"].includes(u.protocol) ? u.toString().slice(0, 500) : "";
  } catch {
    return "";
  }
}
