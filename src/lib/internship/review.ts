import { isReady, missingDays, type DiaryEntry } from "./diary.ts";
import { isDone, todayInIndia, type Todo } from "./rules.ts";

/** The monthly review, with no I/O (review.test.ts): five areas out of 100, what is still missing, and the month's facts. */

export const AREAS = [
  { key: "research", label: "Research and understanding the user", max: 20 },
  { key: "design", label: "Design quality", max: 25 },
  { key: "build", label: "Build quality and accessibility", max: 20 },
  { key: "testing", label: "Testing and improvement", max: 15 },
  { key: "ownership", label: "Ownership, explanation, on time", max: 20 },
] as const;
export type AreaKey = (typeof AREAS)[number]["key"];
export const PASS = 60;

export interface ReviewInput {
  scores: Partial<Record<AreaKey, number>>;
  good: string;
  improve: string;
  focus: string;
}
export interface StageReview extends ReviewInput {
  /** a draft is the founder's alone; the intern sees a review only once it is shared */
  state: "draft" | "shared";
  by: string;
  updatedAt: string;
  sharedAt?: string;
}

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** Keep only the review's own fields. An empty mark stays empty: it never becomes a zero. */
export function cleanReview(raw: Record<string, unknown>): ReviewInput {
  const given = (raw.scores && typeof raw.scores === "object" ? raw.scores : {}) as Record<string, unknown>;
  const text = (v: unknown) => s(v).replace(/\r\n?/g, "\n").trim();
  return {
    scores: Object.fromEntries(AREAS.filter((a) => s(given[a.key]).trim() !== "").map((a) => [a.key, Number(given[a.key])])),
    good: text(raw.good),
    improve: text(raw.improve),
    focus: text(raw.focus),
  };
}

/** Why a review cannot be saved, or null when it can. A draft may be incomplete; a shared review may not. */
export function reviewProblem(r: ReviewInput, stage: { open?: boolean; noRepo?: boolean } | undefined, share: boolean): string | null {
  if (!stage || stage.noRepo) return "This part of the internship has no monthly review.";
  if (!stage.open) return "This project isn't open yet.";
  for (const a of AREAS) {
    const v = r.scores[a.key];
    if (v !== undefined && !(Number.isInteger(v) && v >= 0 && v <= a.max)) return `${a.label}: give a whole number from 0 to ${a.max}.`;
  }
  if ([r.good, r.improve, r.focus].some((t) => t.length > 3000)) return "Keep each answer under 3,000 characters.";
  if (!share) return null;
  const blank = AREAS.find((a) => r.scores[a.key] === undefined);
  if (blank) return `Give marks for "${blank.label}" first.`;
  if (!r.good) return "Write what went well.";
  if (!r.improve) return "Write what to improve.";
  return null;
}

export const totalOf = (r: Pick<ReviewInput, "scores">) => AREAS.reduce((n, a) => n + (Number(r.scores[a.key]) || 0), 0);

/** The day a to-do was first handed in, in India: its pull request opened, or its note sent. */
export function handedInOn(t: Todo): string {
  const events = (Array.isArray(t.devHistory) ? t.devHistory : []) as { at?: string; action?: string }[];
  const at = events.filter((e) => ["Pull request opened", "Handed in"].includes(s(e.action)) && e.at).map((e) => s(e.at)).sort()[0];
  return at ? todayInIndia(new Date(at)) : "";
}

/** What HQ recorded for one project, shown next to the marks so they rest on facts. */
export function stageFacts(stage: { from: string; to: string; todos: Todo[] }, diary: DiaryEntry[], today: string) {
  const { todos } = stage;
  const inside = diary.filter((e) => e.date >= stage.from && e.date <= stage.to);
  const reviewed = (t: Todo) => (Array.isArray(t.reviews) ? (t.reviews as { decision?: string }[]) : []);
  const late = todos.filter((t) => {
    const due = s(t.dueDate);
    const on = handedInOn(t);
    return !!due && (on ? on > due : !isDone(t) && today > due);
  });
  return {
    total: todos.length,
    done: todos.filter(isDone).length,
    late: late.map((t) => s(t.taskKey)),
    pulls: todos.filter((t) => (t.pr as { merged?: boolean } | undefined)?.merged).length,
    sentBack: todos.filter((t) => reviewed(t).some((r) => r.decision === "changes")).length,
    diaryDays: inside.filter(isReady).length,
    hours: inside.filter(isReady).reduce((n, e) => n + e.hours, 0),
    noEntry: missingDays(inside, stage.from, stage.to, today).length,
  };
}
