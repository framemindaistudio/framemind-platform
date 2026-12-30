import "server-only";
import { getRecord, listRecords, mutateCollection, upsertRecord } from "@/lib/hq/records";
import type { BaseRecord } from "@/lib/hq/collections";
import type { SessionUser } from "@/lib/hq/roles";
import { DevError, setupRepo } from "@/lib/dev/server";
import { addCollaborator, createBranch, getFileText, githubUserExists, type Repo } from "@/lib/dev/github";
import { cleanEntry, entryProblem, forDownload, needsApproval, type DiaryEntry } from "./diary";
import type { CaseStudy } from "./report";
import { cleanReview, reviewProblem, type StageReview } from "./review";
import { dayOf, githubLogin, handInProblem, safeLink, startProblem, todayInIndia, type Stage } from "./rules";

/*
 * Project internships: one record per intern with its stages (data/internships.json). Each stage's project and to-dos
 * are ordinary HQ projects and development tasks marked with internshipId, so branches, pull requests, reviews and
 * merging are the same code as client work, while the client, delivery and finance screens leave them out.
 */

type Rec = BaseRecord;
const s = (v: unknown) => (v === undefined || v === null ? "" : String(v)).trim();
const now = () => new Date().toISOString();
const stagesOf = (i: Rec) => (Array.isArray(i.stages) ? (i.stages as Stage[]) : []);
const repoOf = (p: Rec | null | undefined) => (p?.repo && typeof p.repo === "object" ? (p.repo as Repo) : null);
const hist = (t: Rec) => (Array.isArray(t.devHistory) ? (t.devHistory as unknown[]) : []);
const ev = (by: string, action: string, note?: string) => ({ at: now(), by, action, ...(note ? { note } : {}) });

/** What the page needs of a to-do. Anything else on the record stays on the server. */
const TODO_KEYS = ["id", "title", "taskKey", "projectId", "dueDate", "description", "acceptance", "devStatus", "status", "assigneeId", "assignee", "branch", "startedAt", "plain", "noAi", "review", "handIn", "pr", "checks", "reviews", "commits", "lastCommit", "previewUrl", "devHistory", "mergedAt"];
const pick = (r: Rec, keys: string[]) => Object.fromEntries(keys.filter((k) => r[k] !== undefined).map((k) => [k, r[k]])) as Rec;

const DIARY_KEYS = ["id", "internshipId", "date", "kind", "hours", "summary", "links", "skills", "learnings", "blockers", "status", "needsApproval", "comment", "approvedBy", "downloadedAt"];

type DirectPush = { sha: string; at: string; message: string; seenAt?: string };
const pushesOf = (p: Rec | null | undefined) => (Array.isArray(p?.directPushes) ? (p.directPushes as DirectPush[]) : []);

/** `founder` adds what the intern must not see: a review still being written, and the notes about direct pushes. */
async function view(i: Rec, founder: boolean) {
  const [projects, tasks, team, diary] = await Promise.all([listRecords("projects"), listRecords("tasks"), listRecords("team"), listRecords("diaryEntries")]);
  const person = team.find((m) => m.id === s(i.teamId));
  const mine = tasks.filter((t) => s(t.internshipId) === i.id);
  return {
    id: i.id,
    title: s(i.title),
    name: s(person?.name),
    teamId: s(i.teamId),
    mentor: s(i.mentor),
    startDate: s(i.startDate),
    endDate: s(i.endDate),
    ...dayOf(s(i.startDate), s(i.endDate), todayInIndia()),
    today: todayInIndia(),
    githubUsername: s(person?.githubUsername),
    diary: diary
      .filter((d) => s(d.internshipId) === i.id)
      .sort((a, b) => s(b.date).localeCompare(s(a.date)))
      .map((d) => pick(d, DIARY_KEYS) as unknown as DiaryEntry),
    stages: stagesOf(i).map(({ review, ...st }) => {
      const p = projects.find((x) => x.id === st.projectId);
      return {
        ...st,
        ...(review && (founder || review.state === "shared") ? { review } : {}),
        ...(founder ? { directPushes: pushesOf(p).filter((x) => !x.seenAt) } : {}),
        brief: s(p?.brief),
        repo: repoOf(p),
        liveUrl: s(p?.liveUrl),
        stagingUrl: s(p?.stagingUrl),
        todos: mine
          .filter((t) => s(t.projectId) === st.projectId)
          .sort((a, b) => s(a.taskKey).localeCompare(s(b.taskKey), "en", { numeric: true }))
          .map((t) => pick(t, TODO_KEYS)),
      };
    }),
  };
}
export type InternshipView = Awaited<ReturnType<typeof view>>;

/** The signed-in intern's own internship: found by the team member their login is linked to, never by a name or an ID they send. */
async function mine(user: SessionUser) {
  const i = user.teamId ? (await listRecords("internships")).find((x) => s(x.teamId) === user.teamId) : undefined;
  if (!i) throw new DevError("Your login isn't linked to an internship yet. Ask the founder.", 404);
  return i;
}

export const myInternship = async (user: SessionUser) => view(await mine(user), false);
export const allInternships = async () => Promise.all((await listRecords("internships")).map((i) => view(i, true)));

/** An intern's to-do and its stage, only when both belong to that intern. */
async function myTodo(user: SessionUser, taskId: string) {
  const i = await mine(user);
  const t = await getRecord("tasks", taskId);
  const own = t && s(t.internshipId) === i.id ? t : null;
  return { task: own, stage: own ? stagesOf(i).find((st) => st.projectId === s(own.projectId)) : undefined };
}

/** Before an intern uses the shared pull-request actions: the to-do must be theirs. */
export async function assertOwnTodo(user: SessionUser, taskId: string) {
  const { task } = await myTodo(user, taskId);
  if (!task || s(task.assigneeId) !== user.teamId) throw new DevError("That to-do isn't yours.", 403);
}

/** Start a to-do. Its branch is made now, from today's main, so it never begins behind the earlier work. */
export async function startTodo(user: SessionUser, taskId: string) {
  const { task, stage } = await myTodo(user, taskId);
  const problem = startProblem(task, user.teamId ?? "", stage);
  if (problem) throw new DevError(problem, 409);
  if (task!.plain !== true) {
    const repo = repoOf(await getRecord("projects", s(task!.projectId)));
    if (!repo) throw new DevError("This project's repository isn't ready yet. Tell the founder.", 409);
    await createBranch(repo, s(task!.branch));
  }
  await upsertRecord("tasks", { ...task!, status: "doing", devStatus: "in-progress", startedAt: now(), devHistory: [...hist(task!), ev(user.name, "Started")] }, user.name);
}

/** Hand in a to-do that has no code: a line about it and, if there is one, a link. The founder confirms it. */
export async function handIn(user: SessionUser, taskId: string, note: string, link: string) {
  const { task, stage } = await myTodo(user, taskId);
  const problem = handInProblem(task, user.teamId ?? "", stage, note);
  if (problem) throw new DevError(problem, 409);
  const url = safeLink(link);
  if (link.trim() && !url) throw new DevError("Paste the full link, starting with https://");
  await upsertRecord("tasks", { ...task!, devStatus: "in-review", handIn: { note: note.trim().slice(0, 2000), link: url, at: now() }, devHistory: [...hist(task!), ev(user.name, "Handed in")] }, user.name);
}

/** Invite the intern to the repositories of their open stages, and only those. Returns the ones that failed. */
async function invite(i: Rec, login: string) {
  const projects = await listRecords("projects");
  const failed: string[] = [];
  for (const st of stagesOf(i).filter((x) => x.open)) {
    const repo = repoOf(projects.find((p) => p.id === st.projectId));
    if (repo) await addCollaborator(repo, login, "push").catch(() => failed.push(repo.name));
  }
  return failed;
}

/**
 * The intern gives their GitHub username once, and HQ invites that account to their own repositories. Changing it
 * later is for the founder (Team & Payroll), so access can't be passed to another account.
 */
export async function saveGithub(user: SessionUser, input: string) {
  const i = await mine(user);
  const login = githubLogin(input);
  if (!login) throw new DevError("That isn't a GitHub username. It's the name in your profile link: github.com/your-name");
  const team = await listRecords("team");
  const me = team.find((m) => m.id === user.teamId);
  if (!me) throw new DevError("Your login isn't linked to a team record yet. Ask the founder.", 404);
  if (s(me.githubUsername)) throw new DevError("Your GitHub username is already saved. Ask the founder to change it.", 409);
  if (team.some((m) => m.id !== me.id && s(m.githubUsername).toLowerCase() === login.toLowerCase())) throw new DevError("That GitHub account belongs to someone else on the team.", 409);
  if (!(await githubUserExists(login))) throw new DevError(`GitHub has no account called ${login}. Check the spelling.`, 404);
  await upsertRecord("team", { ...me, githubUsername: login }, user.name);
  return { failed: await invite(i, login) };
}

/* ───────────────────────────── diary ───────────────────────────── */

type Entry = DiaryEntry & Rec;
/** One entry per internship and day: the ID is made from both, so saving a day twice updates the same entry. */
const entryId = (internshipId: string, date: string) => `dia_${internshipId}_${date}`;

/** Change diary entries in one commit. The rules run on the latest copy, inside the retry, so two people can't cross. */
const changeDiary = (change: (list: Entry[]) => Entry[], message: string, by: string) => mutateCollection<Entry>("diaryEntries", change, message, by);

/** The intern writes or corrects a day. Only their own text is taken from the browser; every mark is set here. */
export async function saveEntry(user: SessionUser, raw: Record<string, unknown>) {
  const i = await mine(user);
  const { entry, badLinks } = cleanEntry(raw);
  if (badLinks.length) throw new DevError(`This link doesn't work: ${badLinks[0].slice(0, 80)}. Links start with https://`);
  const today = todayInIndia();
  const id = entryId(i.id, entry.date);
  await changeDiary(
    (list) => {
      const at = list.findIndex((e) => e.id === id);
      const old = at < 0 ? null : list[at];
      const problem = entryProblem(entry, { start: s(i.startDate), end: s(i.endDate), today }, old);
      if (problem) throw new DevError(problem, old?.status === "approved" ? 409 : 400);
      const saved = {
        ...entry,
        id,
        internshipId: i.id,
        status: "saved",
        needsApproval: needsApproval(entry.date, today, old),
        createdAt: old?.createdAt ?? now(),
        createdBy: old?.createdBy ?? user.name,
        updatedAt: now(),
        updatedBy: user.name,
      } as Entry;
      if (old) list[at] = saved;
      else list.push(saved);
      return list;
    },
    `Diary: ${entry.date}`,
    user.name,
  );
}

/** The intern removes a day written by mistake: only before it was approved, sent back or downloaded. */
export async function removeEntry(user: SessionUser, date: string) {
  const i = await mine(user);
  const id = entryId(i.id, date);
  await changeDiary(
    (list) => {
      const e = list.find((x) => x.id === id);
      if (!e) throw new DevError("There is no entry for that day.", 404);
      if (e.status !== "saved" || e.downloadedAt) throw new DevError("This entry can't be removed any more. Ask the founder.", 409);
      return list.filter((x) => x.id !== id);
    },
    `Diary: removed ${date}`,
    user.name,
  );
}

/** The intern's entries for the Excel file. They are marked as downloaded, so "new" means new next time. */
export async function downloadDiary(user: SessionUser, want: { onlyNew?: boolean; from?: string; to?: string }): Promise<DiaryEntry[]> {
  const i = await mine(user);
  const own = (list: Entry[]) => forDownload(list.filter((e) => e.internshipId === i.id), want);
  if (!own(await listRecords<Entry>("diaryEntries")).length) throw new DevError(want.onlyNew ? "There are no new entries to download." : "There are no finished entries between those dates.", 409);
  let picked: DiaryEntry[] = [];
  await changeDiary(
    (list) => {
      picked = own(list);
      const ids = new Set(picked.map((e) => e.id));
      return list.map((e) => (ids.has(e.id) ? { ...e, downloadedAt: now() } : e));
    },
    `Diary: downloaded by ${user.name}`,
    user.name,
  );
  return picked.map((e) => pick(e as Entry, DIARY_KEYS) as unknown as DiaryEntry);
}

/* ───────────────────────────── founder ───────────────────────────── */

/** The founder approves entries, or sends one back with a comment. */
export async function answerDiary(internshipId: string, ids: string[], ok: boolean, comment: string, user: SessionUser) {
  const text = comment.trim().slice(0, 1000);
  if (!ids.length) throw new DevError("Choose an entry first.");
  if (!ok && !text) throw new DevError("Say what needs changing.");
  await changeDiary(
    (list) => {
      const want = new Set(ids);
      const found = list.filter((e) => want.has(e.id) && e.internshipId === internshipId);
      if (found.length !== want.size) throw new DevError("Diary entry not found. Reload the page.", 404);
      if (ok && found.some((e) => e.status === "changes")) throw new DevError("An entry is still being corrected. Reload the page.", 409);
      return list.map((e) => (found.includes(e) ? { ...e, status: ok ? "approved" : "changes", comment: ok ? "" : text, approvedBy: ok ? user.name : "", updatedAt: now(), updatedBy: user.name } : e)) as Entry[];
    },
    `Diary: ${ok ? "approved" : "sent back"} ${ids.length} ${ids.length === 1 ? "entry" : "entries"}`,
    user.name,
  );
}

/** Change one stage on the latest copy of the record, so opening a project and saving a review can't undo each other. */
async function changeStage(internshipId: string, n: number, change: (st: Stage) => Stage, what: string, by: string) {
  const list = await mutateCollection<Rec>(
    "internships",
    (all) => {
      const i = all.find((x) => x.id === internshipId);
      if (!i || !stagesOf(i).some((x) => x.n === n)) throw new DevError("Internship project not found.", 404);
      return all.map((x) => (x === i ? { ...i, stages: stagesOf(i).map((st) => (st.n === n ? change(st) : st)), updatedAt: now(), updatedBy: by } : x));
    },
    `Internship: project ${n} ${what}`,
    by,
  );
  return list.find((x) => x.id === internshipId)!;
}

/** The founder saves a month's review as a private draft, or shares it. A shared review stays shared when it is corrected. */
export async function saveReview(internshipId: string, n: number, raw: Record<string, unknown>, share: boolean, user: SessionUser) {
  const input = cleanReview(raw);
  await changeStage(
    internshipId,
    n,
    (st) => {
      const shared = share || st.review?.state === "shared";
      const problem = reviewProblem(input, st, shared);
      if (problem) throw new DevError(problem);
      const review: StageReview = { ...input, state: shared ? "shared" : "draft", by: user.name, updatedAt: now(), ...(shared ? { sharedAt: st.review?.sharedAt || now() } : {}) };
      return { ...st, review };
    },
    share ? "review shared" : "review saved",
    user.name,
  );
}

/** The founder has looked at the direct pushes on a project: their alert goes away, the record stays. */
export async function seePushes(internshipId: string, n: number, shas: string[], user: SessionUser) {
  const i = await getRecord("internships", internshipId);
  const st = i && stagesOf(i).find((x) => x.n === n);
  if (!st) throw new DevError("Internship project not found.", 404);
  await mutateCollection<Rec>("projects", (all) => all.map((p) => (p.id === st.projectId ? { ...p, directPushes: pushesOf(p).map((x) => (shas.includes(x.sha) && !x.seenAt ? { ...x, seenAt: now(), seenBy: user.name } : x)) } : p)), "Internship: direct push checked", user.name);
}

/* ───────────────────────────── final report ───────────────────────────── */

/** The case study of each open project, from its live branch: only merged work counts. */
async function caseStudies(i: Rec): Promise<CaseStudy[]> {
  const projects = await listRecords("projects");
  return Promise.all(
    stagesOf(i)
      .filter((st) => st.open && !st.noRepo)
      .map(async (st): Promise<CaseStudy> => {
        const repo = repoOf(projects.find((p) => p.id === st.projectId));
        if (!repo) return { n: st.n, state: "missing", text: "" };
        try {
          const text = await getFileText(repo, "docs/Case-Study.md", repo.defaultBranch);
          return text === null ? { n: st.n, state: "missing", text: "" } : { n: st.n, state: "ok", text: text.slice(0, 60_000) };
        } catch (e) {
          console.error("[internship report]", repo.name, e instanceof Error ? e.message : e);
          return { n: st.n, state: "error", text: "" };
        }
      }),
  );
}

export const myReport = async (user: SessionUser) => caseStudies(await mine(user));
export async function reportFor(internshipId: string) {
  const i = await getRecord("internships", internshipId);
  if (!i) throw new DevError("Internship not found.", 404);
  return caseStudies(i);
}

/** Open a stage: create its repository (or reconnect it), refresh its documents and invite the intern. Safe to repeat. */
export async function openStage(internshipId: string, n: number, user: SessionUser) {
  const i = await getRecord("internships", internshipId);
  const st = i && stagesOf(i).find((x) => x.n === n);
  if (!i || !st) throw new DevError("Internship project not found.", 404);
  let webhook = "";
  if (!st.noRepo) webhook = (await setupRepo(st.projectId, user.name)).webhook;
  const saved = await changeStage(internshipId, n, (x) => ({ ...x, open: true, openedAt: x.openedAt || now() }), "opened", user.name);
  const person = await getRecord("team", s(i.teamId));
  const login = s(person?.githubUsername);
  return { webhook, invited: !!login, failed: login ? await invite(saved, login) : [] };
}

/** The founder's answer to a to-do handed in without code. */
export async function answerHandIn(taskId: string, ok: boolean, comment: string, user: SessionUser) {
  const t = await getRecord("tasks", taskId);
  if (!t || !s(t.internshipId) || t.plain !== true) throw new DevError("To-do not found.", 404);
  if (s(t.devStatus) !== "in-review") throw new DevError("This to-do hasn't been handed in.", 409);
  if (!ok && !comment.trim()) throw new DevError("Say what needs changing.");
  const review = { by: user.name, decision: ok ? "approved" : "changes", sha: "", at: now(), ...(comment.trim() ? { comment: comment.trim().slice(0, 3000) } : {}) };
  await upsertRecord("tasks", { ...t, status: ok ? "done" : "doing", devStatus: ok ? "merged" : "changes", ...(ok ? { mergedAt: now(), mergedBy: user.name } : {}), reviews: [...(Array.isArray(t.reviews) ? (t.reviews as unknown[]) : []), review], devHistory: [...hist(t), ev(user.name, ok ? "Confirmed" : "Changes requested", comment.trim() || undefined)] }, user.name);
}
