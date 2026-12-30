import assert from "node:assert/strict";
import { test } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import type { DiaryEntry } from "./diary.ts";
import { reportDocx } from "./report-file.ts";
import { buildReport, caseStudyBlocks, type ReportData } from "./report.ts";
import type { StageReview } from "./review.ts";

const TEMPLATE = "# Case study: One\n\n## The problem\n\n## Result\n<!-- Only results you measured. -->\n";
const entry = (date: string, x: Partial<DiaryEntry> = {}) => ({ id: date, internshipId: "i", date, kind: "work", hours: 6.5, summary: `Work ${date}`, links: [], skills: ["Git"], learnings: `Learned ${date}`, blockers: "", status: "saved", needsApproval: false, ...x }) as DiaryEntry;
const shared = { state: "shared", scores: { research: 15, design: 20, build: 14, testing: 9, ownership: 16 }, good: "Clear research", improve: "Spacing", focus: "PRIVATE FOCUS", by: "M", updatedAt: "" } as StageReview;
const data = (x: Partial<ReportData> = {}): ReportData => ({
  name: "Asha <R>",
  title: "UI/UX Design internship",
  mentor: "M",
  startDate: "2027-01-01",
  endDate: "2027-04-30",
  today: "2027-02-02",
  diary: [entry("2027-01-01", { blockers: "No power" }), entry("2027-01-02", { needsApproval: true, summary: "UNAPPROVED" }), entry("2027-01-04", { kind: "leave", hours: 0 })],
  stages: [
    { n: 1, title: "One", from: "2027-01-01", to: "2027-01-31", open: true, brief: "Make it.\n- Fast", repo: { url: "https://github.com/x/one" }, liveUrl: "javascript:alert(1)", review: shared, todos: [{ taskKey: "A-1", title: "A-1: Plan", dueDate: "2027-01-05", devStatus: "merged", pr: { number: 3, url: "https://github.com/x/one/pull/3", merged: true } }, { taskKey: "A-2", title: "A-2: Build" }] },
    { n: 2, title: "Two", from: "2027-02-01", to: "2027-02-28", open: false, brief: "", repo: null, liveUrl: "", todos: [] },
  ],
  ...x,
});
const about = { name: "Studio", about: "A studio." };
const textOf = (r: ReturnType<typeof buildReport>) => JSON.stringify(r.blocks);

test("an untouched template is not a case study; empty headings are named, written ones are kept", () => {
  assert.equal(caseStudyBlocks(TEMPLATE).blocks.length, 0);
  const { blocks, empty } = caseStudyBlocks("# T\n\n## The problem\nRiders **can't** see\nthe [route](https://a.b/c).\n\n- one\n\n| A | B |\n|---|---|\n| 1 |\n\n![Home](x.png)\n\n## Result\n<!-- later -->\n");
  assert.deepEqual(empty, ["Result"]);
  assert.deepEqual(blocks, [
    { t: "h3", text: "The problem" },
    { t: "p", text: "Riders can't see the route (https://a.b/c)." },
    { t: "li", text: "one" },
    { t: "table", head: ["A", "B"], rows: [["1", ""]], widths: [1, 1] },
    { t: "p", text: "[Picture: Home]" },
  ]);
});

test("the draft holds only finished, shared records and names what is missing", () => {
  const r = buildReport(data(), [{ n: 1, state: "ok", text: TEMPLATE }], about);
  const t = textOf(r);
  assert.ok(!t.includes("UNAPPROVED") && !t.includes("PRIVATE FOCUS") && !t.includes("javascript:"));
  assert.ok(t.includes("Clear research") && t.includes("No power") && t.includes('["Total","100","74"]'));
  assert.deepEqual(r.missing.slice(0, 4), ["One: the case study is not written or not merged yet", "Two: not open yet", "1 to-do in the open projects is not finished", "24 days have no diary entry"]);
  assert.ok(r.missing.some((m) => m.includes("1 diary entry is left out until approved")));
  const draft = buildReport(data({ stages: [{ ...data().stages[0], review: { ...shared, state: "draft" } }] }), [{ n: 1, state: "error", text: "" }], about);
  assert.ok(!textOf(draft).includes("Clear research"));
  assert.ok(draft.missing.some((m) => m.includes("could not be read")) && draft.missing.some((m) => m.includes("review is not shared")));
});

test("the Word file: text is escaped, links are real, every part is there", () => {
  const files = unzipSync(reportDocx(buildReport(data(), [], about).blocks, "R & D"));
  const doc = strFromU8(files["word/document.xml"]);
  assert.ok(doc.includes("Asha &lt;R&gt;") && !doc.includes("<R>"));
  const rels = strFromU8(files["word/_rels/document.xml.rels"]);
  for (const id of [...doc.matchAll(/r:id="(\w+)"/g)].map((m) => m[1])) assert.ok(rels.includes(`Id="${id}"`), id);
  assert.ok(strFromU8(files["docProps/core.xml"]).includes("R &amp; D"));
});
