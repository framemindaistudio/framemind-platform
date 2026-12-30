/** Tests for the internship rules and the intern's access list. Run: npm test */
import { test } from "node:test";
import assert from "node:assert/strict";
import { dayOf, githubLogin, handInProblem, safeLink, startProblem, todayInIndia, workingDays, type Stage } from "./rules.ts";

test("working days are Monday to Saturday", () => {
  assert.equal(workingDays("2027-01-01", "2027-01-31"), 26);
  assert.equal(workingDays("2027-01-01", "2027-04-30"), 103);
  assert.equal(workingDays("2027-01-03", "2027-01-03"), 0, "a Sunday");
  assert.deepEqual(dayOf("2027-01-01", "2027-04-30", "2026-12-31"), { day: 0, total: 103 });
  assert.deepEqual(dayOf("2027-01-01", "2027-04-30", "2027-01-01"), { day: 1, total: 103 });
  assert.deepEqual(dayOf("2027-01-01", "2027-04-30", "2027-06-01"), { day: 103, total: 103 });
  assert.equal(todayInIndia(new Date("2026-12-31T19:00:00Z")), "2027-01-01", "the day changes at midnight in India");
});

const open: Stage = { n: 1, title: "One", from: "2027-01-01", to: "2027-01-31", projectId: "p1", open: true };
const todo = { internshipId: "i1", assigneeId: "me", projectId: "p1", devStatus: "todo" };

test("an intern starts only their own to-do, in an open project, once", () => {
  assert.equal(startProblem(todo, "me", open), null);
  assert.match(startProblem(todo, "someone", open) ?? "", /isn't yours/);
  assert.match(startProblem(todo, "", open) ?? "", /isn't yours/, "a login with no team record owns nothing");
  assert.match(startProblem({ ...todo, assigneeId: "" }, "", open) ?? "", /isn't yours/);
  assert.match(startProblem({ ...todo, internshipId: undefined }, "me", open) ?? "", /isn't yours/, "client work is never startable here");
  assert.match(startProblem(todo, "me", { ...open, open: false }) ?? "", /isn't open/);
  assert.match(startProblem(todo, "me", undefined) ?? "", /isn't open/);
  assert.match(startProblem({ ...todo, startedAt: "x" }, "me", open) ?? "", /already started/);
  assert.match(startProblem({ ...todo, devStatus: "merged" }, "me", open) ?? "", /finished/);
});

test("only to-dos without code are handed in by hand", () => {
  const plain = { ...todo, plain: true, startedAt: "x" };
  assert.equal(handInProblem(plain, "me", open, "Done"), null);
  assert.match(handInProblem({ ...plain, plain: false }, "me", open, "Done") ?? "", /pull request/);
  assert.match(handInProblem(plain, "me", open, " ") ?? "", /one line/);
  assert.match(handInProblem(plain, "other", open, "Done") ?? "", /isn't yours/);
  assert.match(handInProblem({ ...plain, startedAt: "" }, "me", open, "Done") ?? "", /Start first/);
});

test("GitHub usernames and links", () => {
  assert.equal(githubLogin(" @some-one "), "some-one");
  assert.equal(githubLogin("https://github.com/some-one/"), "some-one");
  for (const bad of ["", "-x", "x-", "a--b", "a/b", "../x", "a b", "x".repeat(40)]) assert.equal(githubLogin(bad), null, bad);
  assert.equal(safeLink("javascript:alert(1)"), "");
  assert.equal(safeLink("https://figma.com/x"), "https://figma.com/x");
});
