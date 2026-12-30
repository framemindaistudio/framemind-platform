import "server-only";
import { getRecord, listRecords, upsertRecord } from "@/lib/hq/records";
import type { BaseRecord } from "@/lib/hq/collections";
import type { SessionUser } from "@/lib/hq/roles";
import { DevError, setupRepo } from "@/lib/dev/server";
import { addCollaborator, createBranch, githubUserExists, type Repo } from "@/lib/dev/github";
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
const TODO_KEYS = ["id", "title", "taskKey", "projectId", "dueDate", "description", "acceptance", "devStatus", "status", "assigneeId", "assignee", "branch", "startedAt", "plain", "noAi", "review", "handIn", "pr", "checks", "reviews", "commits", "lastCommit", "previewUrl", "devHistory"];
const pick = (r: Rec, keys: string[]) => Object.fromEntries(keys.filter((k) => r[k] !== undefined).map((k) => [k, r[k]])) as Rec;

async function view(i: Rec) {
  const [projects, tasks, team] = await Promise.all([listRecords("projects"), listRecords("tasks"), listRecords("team")]);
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
    stages: stagesOf(i).map((st) => {
      const p = projects.find((x) => x.id === st.projectId);
      return {
        ...st,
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

export const myInternship = async (user: SessionUser) => view(await mine(user));
export const allInternships = async () => Promise.all((await listRecords("internships")).map(view));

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

/* ───────────────────────────── founder ───────────────────────────── */

/** Open a stage: create its repository (or reconnect it), refresh its documents and invite the intern. Safe to repeat. */
export async function openStage(internshipId: string, n: number, user: SessionUser) {
  const i = await getRecord("internships", internshipId);
  const st = i && stagesOf(i).find((x) => x.n === n);
  if (!i || !st) throw new DevError("Internship project not found.", 404);
  let webhook = "";
  if (!st.noRepo) webhook = (await setupRepo(st.projectId, user.name)).webhook;
  const fresh = (await getRecord("internships", internshipId))!;
  const saved = await upsertRecord("internships", { ...fresh, stages: stagesOf(fresh).map((x) => (x.n === n ? { ...x, open: true, openedAt: x.openedAt || now() } : x)) }, user.name);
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
