import type { Reminder } from "@/lib/hq/reminders";
import { missingDays, type DiaryEntry } from "./diary.ts";
import type { StageReview } from "./review.ts";
import { isDone, todayInIndia, workingDays, type Todo } from "./rules.ts";

/**
 * What an internship needs from the founder today, with no I/O (alerts.test.ts). It joins the "Today" list and the
 * morning email (lib/hq/reminders.ts).
 */

export interface AlertInternship {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  diary: DiaryEntry[];
  stages: { n: number; title: string; from: string; to: string; reviewDate?: string; noRepo?: boolean; open?: boolean; review?: StageReview; directPushes?: { sha: string; at: string }[]; todos: Todo[] }[];
}

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const plus = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
export const shortDay = (iso: string) => `${Number(iso.slice(8, 10))} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(iso.slice(5, 7)) - 1]}`;
const label = (t: Todo) => `${s(t.taskKey)} ${s(t.title).replace(/^[A-Z0-9]+-\d+:\s*/, "")}`;
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const level = (date: string, today: string) => (date < today ? "overdue" : date === today ? "today" : "soon") as Reminder["level"];

/** The day the intern last moved a to-do on: how long it has been waiting for the founder. */
function waitingSince(t: Todo, today: string) {
  const at = ((Array.isArray(t.devHistory) ? t.devHistory : []) as { at?: string }[]).map((e) => s(e.at)).filter(Boolean).sort().at(-1);
  return at ? todayInIndia(new Date(at)) : today;
}

export function internshipAlerts(list: AlertInternship[], today: string): Reminder[] {
  const out: Reminder[] = [];
  for (const i of list) {
    // an internship that ended a month ago stops asking
    if (today > plus(i.endDate, 30)) continue;
    const who = i.name || "The intern";
    const add = (key: string, lv: Reminder["level"], title: string, detail: string, date: string) => out.push({ key: `intern-${key}:${i.id}`, area: "internships", level: lv, title, detail, href: "/hq/internships", date });

    i.stages.forEach((st, at) => {
      for (const p of st.directPushes ?? []) add(`main-${p.sha}`, "overdue", `${who} changed the live branch without a review`, `${st.title}, on ${shortDay(todayInIndia(new Date(p.at)))}. Look at it on GitHub, then mark it as checked`, todayInIndia(new Date(p.at)));

      if (st.open) {
        for (const t of st.todos) {
          const status = s(t.devStatus);
          const checks = s((t.checks as { state?: string } | undefined)?.state);
          const since = waitingSince(t, today);
          // the plan promises a review within one working day
          if (status === "in-review") add(`rev-${s(t.taskKey)}`, workingDays(since, today) > 2 ? "overdue" : "today", `Review ${label(t)}`, `${who} handed it in, waiting since ${shortDay(since)}`, since);
          if (status === "approved" && checks !== "failure") add(`merge-${s(t.taskKey)}`, "today", `Merge ${label(t)}`, "You approved it. Merging puts it live", since);
          if (checks === "failure" && !isDone(t)) add(`ci-${s(t.taskKey)}`, "soon", `Checks failed: ${label(t)}`, `${who} has to fix it before it can be merged`, since);
        }
        const late = st.todos.filter((t) => !isDone(t) && s(t.dueDate) && s(t.dueDate) < today && !["in-review", "approved"].includes(s(t.devStatus)));
        if (late.length) add(`late-${st.n}`, "overdue", `${count(late.length, "to-do")} late: ${who}`, late.slice(0, 3).map(label).join(", ") + (late.length > 3 ? ` and ${late.length - 3} more` : ""), s(late[0].dueDate));
      }

      // the review itself, from three days before its date until it is shared; the final week has a presentation instead
      const due = s(st.reviewDate);
      const finished = st.noRepo ? st.todos.some((t) => s(t.review) === "Final review" && isDone(t)) : st.review?.state === "shared";
      if (st.open && due && today >= plus(due, -3) && !finished) add(`month-${st.n}`, level(due, today), st.noRepo ? `Final review with ${who}` : `Monthly review ${st.n} with ${who}`, `${st.title}, ${due < today ? "was planned for" : "planned for"} ${shortDay(due)}${st.review?.state === "draft" ? ". Your draft is saved, not shared" : ""}`, due);

      // the next project, once the review before it is shared
      const before = i.stages[at - 1];
      if (!st.open && today >= plus(st.from, -3) && today <= st.to && (!before || before.noRepo || before.review?.state === "shared")) add(`open-${st.n}`, level(st.from, today), `Open ${st.title} for ${who}`, `It starts on ${shortDay(st.from)}. Its to-dos stay locked until you open it`, st.from);
    });

    const saved = i.diary.filter((e) => e.status === "saved");
    const held = saved.filter((e) => e.needsApproval);
    const saturday = new Date(`${today}T00:00:00Z`).getUTCDay() === 6;
    const ask = saturday ? saved : held;
    if (ask.length) add("diary", "today", `Approve ${count(ask.length, "diary entry", "diary entries")}: ${who}`, saturday ? "The week's entries, every Saturday" : "Written late or corrected. They can't be downloaded until you approve them", ask.map((e) => e.date).sort()[0]);
    const missing = missingDays(i.diary, i.startDate, i.endDate, today);
    if (missing.length > 1) add("nodiary", "soon", `${who} has no diary entry for ${missing.length} days`, missing.slice(-4).map(shortDay).join(", "), missing[0]);
  }
  return out;
}
