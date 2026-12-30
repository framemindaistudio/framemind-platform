import { isReady, missingDays, type DiaryEntry } from "./diary.ts";
import { AREAS, handedInOn, PASS, stageFacts, totalOf, type StageReview } from "./review.ts";
import { isDone, safeLink, workingDays, type Todo } from "./rules.ts";

/**
 * The draft of the internship's final report, with no I/O (report.test.ts). Everything in it was recorded in HQ or
 * written by the intern; what only the intern can write is left as a marked gap, never filled in.
 */

export interface CaseStudy {
  n: number;
  state: "ok" | "missing" | "error";
  text: string;
}
export interface ReportData {
  name: string;
  title: string;
  mentor: string;
  startDate: string;
  endDate: string;
  today: string;
  diary: DiaryEntry[];
  stages: { n: number; title: string; outcome?: string; skill?: string; from: string; to: string; noRepo?: boolean; open?: boolean; brief: string; repo: { url: string } | null; liveUrl: string; review?: StageReview; todos: Todo[] }[];
}

/** `gap` is a highlighted place for the intern to write. A table cell may carry a link. */
export type Cell = string | { text: string; url: string };
export type Block =
  | { t: "title" | "subtitle" | "h1" | "h2" | "h3" | "p" | "li" | "gap"; text: string }
  | { t: "link"; label: string; url: string }
  | { t: "table"; head: string[]; rows: Cell[][]; widths: number[] }
  | { t: "contents" };

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const long = (iso: string) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : "");
const short = (iso: string) => (iso ? `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3)}` : "");
const bare = (t: Todo) => s(t.title).replace(/^[A-Z0-9]+-\d+:\s*/, "");
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const lines = (text: string) => text.split(/\n+/).map((l) => l.trim()).filter(Boolean);

const inline = (v: string) =>
  v
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt: string) => `[Picture: ${alt || "add it here"}]`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, (_, text: string, url: string) => (text === url ? url : `${text} (${url})`))
    .replace(/(\*\*|__|`)(.+?)\1/g, "$2")
    .trim();

/** A case study's Markdown as report blocks, and the headings that have nothing under them yet. */
export function caseStudyBlocks(markdown: string): { blocks: Block[]; empty: string[] } {
  const parts: { head: string; blocks: Block[] }[] = [{ head: "", blocks: [] }];
  let para: string[] = [];
  let table: string[][] = [];
  const now = () => parts[parts.length - 1].blocks;
  const flush = () => {
    if (para.length) now().push({ t: "p", text: inline(para.join(" ")) });
    if (table.length) {
      const width = Math.max(...table.map((r) => r.length));
      const [head, ...rows] = table.map((r) => [...r, ...Array(width - r.length).fill("")] as string[]);
      now().push({ t: "table", head, rows, widths: head.map(() => 1) });
    }
    para = [];
    table = [];
  };
  for (const raw of markdown.replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/g, "").split("\n")) {
    const line = raw.trim();
    const head = /^(#{1,6})\s+(.*)$/.exec(line);
    const item = /^(?:[-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (line.startsWith("|")) {
      if (para.length) flush();
      if (!/^\|[\s:|-]+$/.test(line)) table.push(line.replace(/^\||\|$/g, "").split("|").map((c) => inline(c)));
      continue;
    }
    if (table.length) flush();
    if (head) {
      flush();
      // the file's own title repeats the chapter's
      if (head[1].length > 1) parts.push({ head: inline(head[2]), blocks: [] });
    } else if (item) {
      flush();
      if (item[1].trim()) now().push({ t: "li", text: inline(item[1]) });
    } else if (!line || /^(```|---+$|\*\*\*+$)/.test(line)) flush();
    else para.push(line);
  }
  flush();
  return {
    blocks: parts.filter((p) => p.blocks.length).flatMap((p) => [...(p.head ? [{ t: "h3", text: p.head } as Block] : []), ...p.blocks]),
    empty: parts.filter((p) => p.head && !p.blocks.length).map((p) => p.head),
  };
}

export function buildReport(d: ReportData, studies: CaseStudy[], company: { name: string; about: string }): { blocks: Block[]; missing: string[] } {
  const out: Block[] = [];
  const missing: string[] = [];
  const add = (t: "title" | "subtitle" | "h1" | "h2" | "h3" | "p" | "li" | "gap", text: string) => out.push({ t, text });
  const link = (label: string, url: string) => safeLink(url) && out.push({ t: "link", label, url: safeLink(url) });

  const opened = d.stages.filter((st) => st.open);
  const projects = opened.filter((st) => !st.noRepo);
  const todos = opened.flatMap((st) => st.todos);
  const allTodos = d.stages.flatMap((st) => st.todos);
  const ready = d.diary.filter(isReady).sort((a, b) => a.date.localeCompare(b.date));
  const hours = ready.reduce((n, e) => n + e.hours, 0);
  const over = d.today > d.endDate;
  const merged = todos.filter((t) => (t.pr as { merged?: boolean } | undefined)?.merged).length;

  /* title page */
  add("title", "Internship report");
  add("subtitle", d.title);
  add("p", d.name);
  add("p", `${company.name}, ${long(d.startDate)} to ${long(d.endDate)}`);
  if (d.mentor) add("p", `Mentor: ${d.mentor}`);
  add("gap", "Add your USN, department, college and internal guide, in your college's format.");
  add("p", `Draft made on ${long(d.today)} from the records in FrameMind HQ.`);
  out.push({ t: "contents" });

  add("h1", "Acknowledgement");
  add("gap", "Write this yourself: who helped you, and how.");
  add("h1", "Summary");
  add("gap", "Write this last, in about 150 words: what you did, what you made and the main thing you learned.");

  add("h1", "About the company");
  add("p", company.about);

  add("h1", "About the internship");
  add("p", `${d.title} at ${company.name}, from ${long(d.startDate)} to ${long(d.endDate)}${d.mentor ? `, with ${d.mentor} as mentor` : ""}. Each month had one project, taken from research to a finished result, and ended with a case study and a review.`);
  out.push({
    t: "table",
    head: ["Item", over ? "Total" : `Up to ${short(d.today)}`],
    rows: [
      ["Working days in the period (Monday to Saturday)", String(workingDays(d.startDate, d.endDate))],
      ["Days worked, from the diary", String(ready.length)],
      ["Hours worked, from the diary", String(hours)],
      ["Leave and holidays in the diary", String(d.diary.filter((e) => e.kind !== "work").length)],
      ["To-dos finished", `${allTodos.filter(isDone).length} of ${allTodos.length}`],
      ["Pull requests reviewed and merged", String(merged)],
    ],
    widths: [3, 1],
  });

  /* one chapter for each project */
  for (const st of projects) {
    const f = stageFacts(st, d.diary, d.today);
    add("h1", `Project ${st.n}: ${st.title}`);
    add("p", `${long(st.from)} to ${long(st.to)}.${st.skill ? ` Skills practised: ${st.skill}.` : ""}`);
    if (st.repo) link("Repository", st.repo.url);
    link("Live site", st.liveUrl);
    if (st.brief) {
      add("h2", "The brief");
      for (const l of lines(st.brief)) out.push(/^[-*•]\s+/.test(l) ? { t: "li", text: inline(l.replace(/^[-*•]\s+/, "")) } : { t: "p", text: inline(l) });
    }

    add("h2", "Case study");
    const cs = studies.find((c) => c.n === st.n);
    const study = cs?.state === "ok" ? caseStudyBlocks(cs.text) : { blocks: [], empty: [] };
    if (study.blocks.length) {
      out.push(...study.blocks);
      if (study.empty.length) {
        add("gap", `Still empty in your case study: ${study.empty.join(", ")}.`);
        missing.push(`${st.title}: the case study has empty parts (${study.empty.join(", ")})`);
      }
    } else if (cs?.state === "error") {
      add("gap", "HQ could not read this case study from GitHub. Download the draft again later, or paste it here.");
      missing.push(`${st.title}: the case study could not be read from GitHub. Try again`);
    } else {
      add("gap", "Your case study is not on the live branch yet. Write docs/Case-Study.md, get it merged, then download the draft again.");
      missing.push(`${st.title}: the case study is not written or not merged yet`);
    }

    add("h2", "Work done");
    add("p", `${f.done} of ${count(f.total, "to-do")} finished, ${count(f.pulls, "pull request")} merged${f.sentBack ? `, ${f.sentBack} improved after review comments` : ""}.`);
    out.push(todoTable(st.todos));
  }

  const last = opened.filter((st) => st.noRepo);
  for (const st of last) {
    add("h1", st.title);
    add("p", `${long(st.from)} to ${long(st.to)}.`);
    out.push(todoTable(st.todos));
  }

  /* diary */
  add("h1", "The internship diary");
  if (ready.length) {
    const months = [...new Set(ready.map((e) => e.date.slice(0, 7)))];
    out.push({ t: "table", head: ["Month", "Days worked", "Hours"], rows: months.map((m) => { const es = ready.filter((e) => e.date.startsWith(m)); return [`${MONTHS[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`, String(es.length), String(es.reduce((n, e) => n + e.hours, 0))]; }), widths: [2, 1, 1] });
    const skills = new Map<string, number>();
    for (const e of ready) for (const k of e.skills) skills.set(k, (skills.get(k) ?? 0) + 1);
    add("h2", "Skills used");
    add("p", [...skills].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `${k} (${count(n, "day")})`).join(", "));
    const problems = ready.filter((e) => e.blockers);
    if (problems.length) {
      add("h2", "Problems met on the way");
      for (const e of problems) add("li", `${short(e.date)}: ${e.blockers.replace(/\s*\n\s*/g, " ")}`);
    }
    add("p", "Every entry is in the appendix.");
  } else add("p", "There are no finished diary entries yet.");

  /* reviews */
  add("h1", "Monthly reviews");
  const shared = projects.filter((st) => st.review?.state === "shared");
  if (shared.length) {
    add("p", `The mentor marked each project out of 100. ${PASS} or more moves on to the next project.`);
    out.push({
      t: "table",
      head: ["Area", "Out of", ...shared.map((st) => `Project ${st.n}`)],
      rows: [...AREAS.map((a) => [a.label, String(a.max), ...shared.map((st) => s(st.review!.scores[a.key]))]), ["Total", "100", ...shared.map((st) => String(totalOf(st.review!)))]],
      widths: [4, 1, ...shared.map(() => 1.2)],
    });
    for (const st of shared) {
      add("h2", `Review ${st.n}: ${st.title}`);
      add("h3", "What went well");
      for (const l of lines(st.review!.good)) add("p", l);
      add("h3", "What to improve");
      for (const l of lines(st.review!.improve)) add("p", l);
    }
  } else add("p", "No review has been shared yet.");

  add("h1", "What I learned");
  add("gap", "Write this yourself. Your diary's \"Learned\" column in the appendix is a good place to start.");
  add("h1", "Conclusion");
  add("gap", "Write this yourself: what changed in how you work, and what you would do next.");

  add("h1", "Appendix: diary entries");
  if (ready.length) out.push({ t: "table", head: ["Date", "Hours", "Work", "Learned"], rows: ready.map((e) => [short(e.date), String(e.hours), e.summary, e.learnings]), widths: [1, 0.8, 4, 3.4] });
  else add("p", "No finished entries yet.");

  /* what still stands between this draft and the finished report */
  for (const st of d.stages.filter((x) => !x.open)) missing.push(`${st.title}: not open yet`);
  const left = todos.filter((t) => !isDone(t)).length;
  if (left) missing.push(`${count(left, "to-do")} in the open projects ${left === 1 ? "is" : "are"} not finished`);
  for (const st of projects.filter((x) => x.review?.state !== "shared")) missing.push(`${st.title}: the monthly review is not shared yet`);
  const noEntry = missingDays(d.diary, d.startDate, d.endDate, d.today).length;
  if (noEntry) missing.push(`${count(noEntry, "day has", "days have")} no diary entry`);
  const held = d.diary.filter((e) => e.kind === "work" && !isReady(e)).length;
  if (held) missing.push(`${count(held, "diary entry", "diary entries")} ${held === 1 ? "is" : "are"} left out until approved`);
  missing.push("Your own parts, marked in yellow: college details, acknowledgement, summary, what you learned and conclusion");
  return { blocks: out, missing };
}

function todoTable(todos: Todo[]): Block {
  return {
    t: "table",
    head: ["ID", "To-do", "Due", "Handed in", "Pull request or link"],
    rows: todos.map((t) => {
      const pr = t.pr as { number?: number; url?: string } | undefined;
      const url = safeLink(s(pr?.url) || s((t.handIn as { link?: string } | undefined)?.link));
      return [s(t.taskKey), `${bare(t)}${isDone(t) ? "" : " (not finished)"}`, short(s(t.dueDate)), short(handedInOn(t)), url ? { text: pr?.number ? `#${pr.number}` : "Link", url } : ""];
    }),
    widths: [1.1, 4, 1, 1.1, 1.3],
  };
}
