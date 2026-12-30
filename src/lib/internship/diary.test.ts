import test from "node:test";
import assert from "node:assert/strict";
import { strFromU8, unzipSync } from "fflate";
import { cleanEntry, draftFor, entryProblem, forDownload, isReady, missingDays, needsApproval, type DiaryEntry } from "./diary.ts";
import { COLUMNS, diaryXlsx, rowOf } from "./diary-file.ts";

const dates = { start: "2027-01-01", end: "2027-04-30", today: "2027-01-08" };
const raw = { date: "2027-01-07", kind: "work", hours: 6.5, summary: "Studied two sites", links: "https://a.com, https://b.com", skills: ["GitHub", "github"], learnings: "Riders look for the map first", blockers: "" };
const entry = (over: Partial<DiaryEntry> = {}): DiaryEntry => ({ ...cleanEntry(raw).entry, id: "x", internshipId: "i", status: "saved", needsApproval: false, ...over });
const problem = (over: object, old?: DiaryEntry) => entryProblem(cleanEntry({ ...raw, ...over }).entry, dates, old);

test("an entry is tidied, and unsafe links are reported", () => {
  const { entry: e, badLinks } = cleanEntry({ ...raw, links: "https://a.com javascript:alert(1) https://a.com/", status: "approved", downloadedAt: "x" });
  assert.deepEqual(e.links, ["https://a.com/"]);
  assert.deepEqual(badLinks, ["javascript:alert(1)"]);
  assert.deepEqual(e.skills, ["GitHub"]);
  assert.ok(!("status" in e) && !("downloadedAt" in e), "the browser cannot set these");
  const leave = cleanEntry({ ...raw, kind: "leave", summary: "Family function" }).entry;
  assert.deepEqual([leave.hours, leave.skills, leave.learnings, leave.summary], [0, [], "", "Family function"]);
});

test("dates: never the future, never outside the internship", () => {
  assert.equal(problem({}), null);
  assert.equal(problem({ date: "2027-01-08" }), null);
  assert.match(problem({ date: "2027-01-09" }) ?? "", /hasn't come/);
  assert.match(problem({ date: "2026-12-31" }) ?? "", /outside/);
  assert.match(entryProblem(entry({ date: "2027-05-01" }), { ...dates, today: "2027-05-02" }) ?? "", /outside/);
  for (const bad of ["", "2027-02-30", "07-01-2027", "x"]) assert.match(problem({ date: bad }) ?? "", /Choose a date/, bad);
});

test("fields follow VTU's limits", () => {
  for (const h of [1, 0.25 + 1, 24]) assert.equal(problem({ hours: h }), null, String(h));
  for (const h of [0, 0.75, 24.25, 6.3, "", "x", NaN, Infinity]) assert.match(problem({ hours: h }) ?? "", /Hours/, String(h));
  assert.match(problem({ summary: " " }) ?? "", /what you did/);
  assert.match(problem({ learnings: "" }) ?? "", /learned/);
  assert.match(problem({ skills: [] }) ?? "", /skill/);
  assert.equal(problem({ summary: "x".repeat(2000), learnings: "x".repeat(2000), blockers: "x".repeat(1000) }), null);
  assert.match(problem({ summary: "x".repeat(2001) }) ?? "", /2,000/);
  assert.match(problem({ blockers: "x".repeat(1001) }) ?? "", /1,000/);
  assert.equal(problem({ kind: "leave", hours: "", summary: "", learnings: "", skills: [] }), null);
});

test("approved entries are locked; late or returned ones wait for approval", () => {
  assert.match(problem({}, entry({ status: "approved" })) ?? "", /locked/);
  assert.equal(needsApproval("2027-01-06", "2027-01-08"), false);
  assert.equal(needsApproval("2027-01-05", "2027-01-08"), true);
  assert.equal(needsApproval("2027-01-08", "2027-01-08", entry({ status: "changes" })), true);
  assert.equal(needsApproval("2027-01-08", "2027-01-08", entry({ needsApproval: true })), true, "saving twice doesn't clear it");
  assert.equal(isReady(entry()), true);
  assert.equal(isReady(entry({ needsApproval: true })), false);
  assert.equal(isReady(entry({ needsApproval: true, status: "approved" })), true);
  assert.equal(isReady(entry({ status: "changes" })), false);
  assert.equal(isReady(entry({ kind: "leave", status: "approved" })), false);
});

test("downloads: new entries, or a range, oldest first", () => {
  const list = [entry({ date: "2027-01-07" }), entry({ date: "2027-01-05", downloadedAt: "x" }), entry({ date: "2027-01-06", status: "changes" }), entry({ date: "2027-01-04" })];
  const got = (w: object) => forDownload(list, w).map((e) => e.date.slice(8));
  assert.deepEqual(got({ onlyNew: true }), ["04", "07"]);
  assert.deepEqual(got({}), ["04", "05", "07"]);
  assert.deepEqual(got({ from: "2027-01-05", to: "2027-01-06" }), ["05"]);
});

test("missing days are Monday to Saturday, up to yesterday", () => {
  assert.deepEqual(missingDays([{ date: "2027-01-02" }], "2027-01-01", "2027-04-30", "2027-01-05"), ["2027-01-01", "2027-01-04"]);
  assert.deepEqual(missingDays([], "2027-01-01", "2027-04-30", "2027-01-01"), []);
  assert.equal(missingDays([], "2027-01-01", "2027-04-30", "2028-01-01").length, 103);
});

test("the draft uses only what the intern did that day in India", () => {
  const todo = { title: "MT-102: Study 6 sites", pr: { url: "https://github.com/o/r/pull/2" }, devHistory: [{ at: "2027-01-06T19:00:00Z", by: "G", action: "Started" }, { at: "2027-01-07T10:00:00Z", by: "Founder", action: "Approved" }, { at: "2027-01-07T12:00:00Z", by: "G", action: "Pull request opened" }] };
  assert.deepEqual(draftFor("2027-01-07", [todo], "G"), { summary: "Study 6 sites: started it and opened the pull request.", links: ["https://github.com/o/r/pull/2"] });
  assert.equal(draftFor("2027-01-06", [todo], "G").summary, "", "19:00 UTC is already the 7th in India");
});

test("the Excel file has VTU's columns and only plain text", () => {
  const e = entry({ summary: '=HYPERLINK("http://x") <b> & \u0001ಕನ್ನಡ\nline 2' });
  assert.deepEqual(rowOf(e).slice(0, 3), ["2027-01-07", "Thu", 6.5]);
  const files = unzipSync(diaryXlsx([e], "Asha"));
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
  for (const c of COLUMNS) assert.ok(sheet.includes(`>${c}<`), c);
  assert.ok(!sheet.includes("<f>"));
  assert.ok(sheet.includes("=HYPERLINK(&quot;http://x&quot;) &lt;b&gt; &amp; ಕನ್ನಡ\nline 2"));
  assert.ok(sheet.includes("<v>6.5</v>"));
  assert.ok(strFromU8(files["xl/workbook.xml"]).includes('name="Asha"'));
});
