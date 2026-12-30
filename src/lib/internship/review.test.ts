import assert from "node:assert/strict";
import { test } from "node:test";
import { internshipAlerts, type AlertInternship } from "./alerts.ts";
import type { DiaryEntry } from "./diary.ts";
import { AREAS, cleanReview, handedInOn, reviewProblem, stageFacts, totalOf, type StageReview } from "./review.ts";

const full = { research: 15, design: 20, build: 14, testing: 9, ownership: 16 };
const open = { open: true };

test("a review: marks stay in range, an empty mark is not a zero, sharing needs everything", () => {
  const r = cleanReview({ scores: { ...full, testing: "" }, good: " Clear research ", improve: "Spacing", state: "shared", by: "me" });
  assert.deepEqual(Object.keys(r), ["scores", "good", "improve", "focus"]);
  assert.equal(r.scores.testing, undefined);
  assert.equal(reviewProblem(r, open, false), null);
  assert.match(reviewProblem(r, open, true)!, /Testing and improvement/);
  assert.equal(reviewProblem(cleanReview({ scores: full, good: "a", improve: "b" }), open, true), null);
  for (const bad of [21, -1, 1.5, "x", Infinity]) assert.match(reviewProblem(cleanReview({ scores: { research: bad } }), open, false)!, /whole number/);
  assert.match(reviewProblem(cleanReview({ scores: full, good: "", improve: "b" }), open, true)!, /went well/);
  assert.match(reviewProblem(r, { open: false }, false)!, /isn't open/);
  assert.match(reviewProblem(r, { open: true, noRepo: true }, false)!, /no monthly review/);
  assert.equal(totalOf(r), 65);
  assert.equal(AREAS.reduce((n, a) => n + a.max, 0), 100);
});

const todo = (key: string, x: Record<string, unknown> = {}) => ({ taskKey: key, title: `${key}: Do ${key}`, dueDate: "2027-01-09", ...x });
const entry = (date: string, x: Partial<DiaryEntry> = {}) => ({ id: date, internshipId: "i", date, kind: "work", hours: 6, summary: "s", links: [], skills: ["Git"], learnings: "l", blockers: "", status: "saved", needsApproval: false, ...x }) as DiaryEntry;

test("facts: handed in is the first pull request, in India's date; waiting on the founder isn't late", () => {
  const events = (at: string) => ({ devHistory: [{ at, action: "Pull request opened" }, { at: "2027-01-20T05:00:00Z", action: "Pull request reopened" }] });
  assert.equal(handedInOn(todo("A", events("2027-01-09T19:00:00Z"))), "2027-01-10");
  const f = stageFacts({ from: "2027-01-01", to: "2027-01-31", todos: [todo("A", events("2027-01-09T10:00:00Z")), todo("B", events("2027-01-09T19:00:00Z")), todo("C"), todo("D", { dueDate: "2027-01-30" })] }, [entry("2027-01-02"), entry("2027-02-02")], "2027-01-12");
  assert.deepEqual(f.late, ["B", "C"]);
  assert.equal(f.diaryDays, 1);
});

const base = (): AlertInternship => ({
  id: "i",
  name: "Asha",
  startDate: "2027-01-01",
  endDate: "2027-04-30",
  diary: [],
  stages: [
    { n: 1, title: "One", from: "2027-01-01", to: "2027-01-31", reviewDate: "2027-01-30", open: true, todos: [] },
    { n: 2, title: "Two", from: "2027-02-01", to: "2027-02-28", reviewDate: "2027-02-27", todos: [] },
  ],
});
const keys = (i: AlertInternship, today: string) => internshipAlerts([i], today).filter((a) => !a.key.includes("nodiary")).map((a) => `${a.key.split(":")[0].slice(7)} ${a.level}`);

test("review alert: three days before, on the day, after it, and gone once shared", () => {
  assert.deepEqual(keys(base(), "2027-01-26"), []);
  assert.deepEqual(keys(base(), "2027-01-27"), ["month-1 soon"]);
  assert.deepEqual(keys(base(), "2027-01-30"), ["month-1 today"]);
  const i = base();
  i.stages[0].review = { state: "draft" } as StageReview;
  assert.deepEqual(keys(i, "2027-02-01"), ["month-1 overdue"]);
  // the next project is asked for only after the review
  i.stages[0].review = { state: "shared" } as StageReview;
  assert.deepEqual(keys(i, "2027-01-30"), ["open-2 soon"]);
  assert.deepEqual(keys(i, "2027-02-02"), ["open-2 overdue"]);
});

test("to-dos: waiting, ready to merge, late; a review is overdue after one working day", () => {
  const i = base();
  const at = (iso: string) => ({ devHistory: [{ at: iso, action: "Pull request opened" }] });
  i.stages[0].todos = [todo("A", { devStatus: "in-review", ...at("2027-01-08T10:00:00Z") }), todo("B", { devStatus: "approved" }), todo("C", { devStatus: "in-progress" }), todo("D", { devStatus: "merged" })];
  assert.deepEqual(keys(i, "2027-01-09"), ["rev-A today", "merge-B today"]);
  assert.deepEqual(keys(i, "2027-01-11"), ["rev-A overdue", "merge-B today", "late-1 overdue"]);
  i.stages[0].open = false;
  assert.deepEqual(keys(i, "2027-01-11"), ["open-1 overdue"]);
});

test("diary: late entries any day, the whole week on Saturday, and missed days", () => {
  const i = base();
  i.diary = [entry("2027-01-01", { needsApproval: true }), entry("2027-01-02"), entry("2027-01-04")];
  const of = (today: string) => internshipAlerts([i], today).filter((a) => a.key.includes("diary")).map((a) => a.title);
  assert.deepEqual(of("2027-01-05"), ["Approve 1 diary entry: Asha"]);
  assert.deepEqual(of("2027-01-09"), ["Approve 3 diary entries: Asha", "Asha has no diary entry for 4 days"]);
});

test("a push to the live branch is told until it is checked, and an old internship goes quiet", () => {
  const i = base();
  i.stages[0].directPushes = [{ sha: "abc", at: "2027-01-05T10:00:00Z" }];
  assert.deepEqual(keys(i, "2027-01-06"), ["main-abc overdue"]);
  assert.deepEqual(keys(i, "2027-06-15"), []);
});
