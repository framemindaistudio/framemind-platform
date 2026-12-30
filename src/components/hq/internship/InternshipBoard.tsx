"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ExternalLink, FolderGit2, Lock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Overlay";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Panel } from "@/components/hq/ui";
import { Notice } from "@/components/hq/sales/bits";
import { DevStatusBadge, DevTaskDrawer, type Rec, type RepoInfo } from "@/components/hq/dev/DevTask";
import type { DiaryEntry } from "@/lib/internship/diary";
import type { StageReview } from "@/lib/internship/review";
import { cn, formatDate } from "@/lib/utils";
import { Diary } from "./Diary";
import { Report } from "./Report";
import { Reviews } from "./Reviews";

export interface StageView {
  n: number;
  title: string;
  outcome?: string;
  skill?: string;
  from: string;
  to: string;
  reviewDate?: string;
  noRepo?: boolean;
  open?: boolean;
  brief: string;
  repo: RepoInfo | null;
  liveUrl: string;
  stagingUrl: string;
  review?: StageReview;
  /** founder only: pushes to the live branch that skipped the review */
  directPushes?: { sha: string; at: string; message: string }[];
  todos: Rec[];
}
export interface Internship {
  id: string;
  title: string;
  name: string;
  teamId: string;
  mentor: string;
  startDate: string;
  endDate: string;
  day: number;
  total: number;
  today: string;
  githubUsername: string;
  diary: DiaryEntry[];
  stages: StageView[];
}
type Review = { by: string; decision: string; at: string; comment?: string };

const s = (v: unknown) => (v === undefined || v === null ? "" : String(v));
export const isDone = (t: Rec) => ["merged", "closed"].includes(s(t.devStatus));
export const bare = (t: Rec) => s(t.title).replace(/^[A-Z0-9]+-\d+:\s*/, "");
const day = (iso: unknown) => (s(iso) ? formatDate(s(iso), { day: "numeric", month: "short", year: undefined }) : "");
const lastReview = (t: Rec) => (Array.isArray(t.reviews) ? (t.reviews as Review[]).at(-1) : undefined);

/** Every action answers with the fresh internship, so the page never shows an old state. */
export type Act = (body: Record<string, unknown>) => Promise<void>;

/** One internship: what to do now, feedback, and the whole roadmap. The intern and the founder see the same board. */
export function InternshipBoard({ data, founder = false, act, reload }: { data: Internship; founder?: boolean; act: Act; reload: () => Promise<unknown> }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const all = data.stages.flatMap((st) => st.todos.map((t) => ({ t, st })));
  const live = all.filter(({ t, st }) => st.open && !isDone(t));
  const current = live.find(({ t }) => s(t.devStatus) === "changes") ?? live.find(({ t }) => t.startedAt && s(t.devStatus) === "in-progress") ?? live.find(({ t }) => !t.startedAt) ?? live[0];
  const waiting = live.filter(({ t }) => ["in-review", "approved"].includes(s(t.devStatus)));
  const feedback = live.filter(({ t }) => s(t.devStatus) === "changes");
  const doneCount = all.filter(({ t }) => isDone(t)).length;
  const picked = all.find(({ t }) => t.id === openId);

  // the report is the last month's work; until then the intern doesn't need it on the page
  const lastMonth = data.stages.some((st) => st.noRepo && st.open) || Date.parse(data.endDate) - Date.parse(data.today) <= 30 * 86_400_000;

  const run = async (key: string, body: Record<string, unknown>) => {
    setBusy(key);
    setError("");
    try {
      await act(body);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work.");
    } finally {
      setBusy("");
    }
  };

  const row = (t: Rec, st: StageView, note?: React.ReactNode) => {
    const late = !isDone(t) && !!s(t.dueDate) && s(t.dueDate) < data.today;
    return (
      <li key={t.id}>
        <button className="flex w-full items-start gap-3 py-2.5 text-left text-sm hover:bg-paper" onClick={() => setOpenId(t.id)}>
          <span className="mt-0.5 shrink-0">{isDone(t) ? <CheckCircle2 className="size-4 text-ok" aria-label="Done" /> : st.open ? <span className="block size-4 rounded-full border-2 border-graphite/25" /> : <Lock className="size-4 text-blueprint" aria-label="Not open yet" />}</span>
          <span className="min-w-0 flex-1">
            <span className={cn("block font-medium", isDone(t) && "text-blueprint line-through")}>{bare(t)}</span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-blueprint">
              <code className="font-mono">{s(t.taskKey)}</code>
              <span className={cn(late && "font-semibold text-bad")}>
                {late ? "Was due" : "Due"} {day(t.dueDate)}
              </span>
              {t.review ? <span className="font-semibold text-charcoal">{s(t.review)}</span> : null}
              {t.noAi ? <span>Without AI</span> : null}
            </span>
            {note}
          </span>
          {(t.startedAt || isDone(t)) ? <DevStatusBadge status={t.devStatus} /> : null}
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-5">
      {error && <Notice tone="bad">{error}</Notice>}
      {data.stages.map((st) =>
        st.directPushes?.length ? (
          <section key={st.n} role="alert" className="rounded-[var(--radius-md)] border border-bad/30 bg-bad/10 p-4 text-sm">
            <h2 className="font-semibold text-bad">The live branch of {st.title} was changed without a review</h2>
            <ul className="mt-2 space-y-1">
              {st.directPushes.map((p) => (
                <li key={p.sha}>
                  {day(p.at)}:{" "}
                  <a className="underline" href={`${st.repo?.url}/commit/${p.sha}`} target="_blank" rel="noreferrer">
                    {p.message || p.sha.slice(0, 7)}
                  </a>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="secondary" className="mt-3" disabled={!!busy} onClick={() => void run(`seen${st.n}`, { action: "seen", internship: data.id, stage: st.n, shas: st.directPushes!.map((p) => p.sha) })}>
              Mark as checked
            </Button>
          </section>
        ) : null,
      )}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[var(--radius-md)] bg-graphite p-5 text-paper sm:p-6">
          <p className="text-sm text-paper/70">
            {data.day === 0 ? `Starts ${formatDate(data.startDate)}` : `Day ${data.day} of ${data.total}`} · {doneCount} of {all.length} to-dos done
          </p>
          {current ? (
            <>
              <h2 className="mt-3 text-xl font-bold leading-snug sm:text-2xl">{bare(current.t)}</h2>
              <p className="mt-1 text-sm text-paper/70">
                {current.st.title} · due {day(current.t.dueDate)}
              </p>
              <Button variant="lime" className="mt-5" onClick={() => setOpenId(current.t.id)}>
                {founder ? "Open to-do" : s(current.t.devStatus) === "changes" ? "See the feedback" : current.t.startedAt ? "Continue" : "Open and start"}
              </Button>
            </>
          ) : (
            <h2 className="mt-3 text-xl font-bold leading-snug">{doneCount === all.length && all.length ? "Every to-do is done." : !data.stages.some((st) => st.open) ? (founder ? "Open the first project to begin." : "Your first project isn't open yet.") : founder ? "Open the next project after its review." : "Your next project opens after the review."}</h2>
          )}
        </section>

        <Panel title="Feedback and reviews">
          {feedback.length || waiting.length ? (
            <ul className="divide-y divide-graphite/10">
              {feedback.map(({ t, st }) => row(t, st, lastReview(t)?.comment ? <span className="mt-1 block text-sm text-charcoal">{lastReview(t)!.comment}</span> : null))}
              {waiting.map(({ t, st }) => row(t, st))}
            </ul>
          ) : (
            <p className="text-sm text-blueprint">{founder ? "Nothing is waiting for your review." : `Nothing waiting. ${data.mentor || "Your mentor"}'s comments appear here.`}</p>
          )}
        </Panel>
      </div>

      <Diary data={data} founder={founder} act={act} reload={reload} />

      <Reviews data={data} founder={founder} act={act} />

      <section aria-label="Roadmap" className="space-y-3">
        {data.stages.map((st) => {
          const done = st.todos.filter(isDone).length;
          const isNow = current?.st.n === st.n;
          return (
            <details key={st.n} open={isNow || (!current && st.n === 1)} className="group rounded-[var(--radius-md)] border border-graphite/12 bg-paper-50">
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block text-base font-semibold">{st.title}</span>
                  <span className="text-xs text-blueprint">
                    {day(st.from)} to {day(st.to)}
                    {st.reviewDate ? ` · review ${day(st.reviewDate)}` : ""}
                  </span>
                </span>
                <span className="text-xs tabular-nums text-charcoal">
                  {done}/{st.todos.length} done
                </span>
                {st.open ? done === st.todos.length ? <Badge tone="ok">Finished</Badge> : <Badge tone="info">Open</Badge> : <Badge tone="outline">Not open yet</Badge>}
                <ChevronDown className="size-4 text-blueprint transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <div className="border-t border-graphite/10 px-5 py-4">
                {st.brief && <p className="max-w-[70ch] whitespace-pre-line text-sm text-charcoal">{st.brief}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  {st.repo && (
                    <a className="inline-flex items-center gap-1.5 font-medium underline" href={st.repo.url} target="_blank" rel="noreferrer">
                      <FolderGit2 className="size-4" /> {st.repo.name}
                    </a>
                  )}
                  {(st.liveUrl || st.stagingUrl) && (
                    <a className="inline-flex items-center gap-1.5 font-medium underline" href={st.liveUrl || st.stagingUrl} target="_blank" rel="noreferrer">
                      {st.liveUrl ? "Live site" : "Preview"} <ExternalLink className="size-3.5" />
                    </a>
                  )}
                  {founder && (
                    <Button size="sm" variant={st.open ? "ghost" : "primary"} disabled={!!busy} onClick={() => void run(`open${st.n}`, { action: "open", internship: data.id, stage: st.n })}>
                      {busy === `open${st.n}` ? "Working…" : st.open ? "Refresh repository and invite" : st.noRepo ? "Open these to-dos" : "Open project and create repository"}
                    </Button>
                  )}
                </div>
                <ul className="mt-3 divide-y divide-graphite/10">{st.todos.map((t) => row(t, st))}</ul>
              </div>
            </details>
          );
        })}
      </section>

      {data.today >= data.startDate && (founder || lastMonth) && <Report data={data} founder={founder} />}

      {picked &&
        (picked.t.plain ? (
          <PlainTodo key={picked.t.id} todo={picked.t} open={!!picked.st.open} founder={founder} act={act} onClose={() => setOpenId(null)} />
        ) : (
          <DevTaskDrawer
            key={picked.t.id}
            task={picked.t}
            repo={picked.st.repo}
            team={[{ id: data.teamId, name: data.name, codeReviewer: false }]}
            notStarted={picked.t.startedAt || isDone(picked.t) ? undefined : <StartBox todo={picked.t} open={!!picked.st.open} founder={founder} act={act} />}
            onClose={() => setOpenId(null)}
            onChanged={reload}
          />
        ))}
    </div>
  );
}

/** Before a to-do is started: the button that makes its branch, or why it can't start yet. */
function StartBox({ todo, open, founder, act }: { todo: Rec; open: boolean; founder: boolean; act: Act }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!open) return <p className="rounded-[var(--radius-sm)] bg-graphite/5 px-4 py-3 text-charcoal">This project opens after the previous review.</p>;
  if (founder) return <p className="rounded-[var(--radius-sm)] bg-graphite/5 px-4 py-3 text-charcoal">Not started yet. The branch is made when the intern presses Start.</p>;
  return (
    <div className="rounded-[var(--radius-sm)] bg-graphite/5 px-4 py-4">
      <Button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await act({ action: "start", task: todo.id });
          } catch (e) {
            setError(e instanceof Error ? e.message : "That did not work.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Starting…" : "Start this to-do"}
      </Button>
      <p className="mt-2 text-xs text-charcoal">{todo.plain ? "Start it when you begin the work." : "HQ makes its branch and shows the commands to begin."}</p>
      {error && <p className="mt-2 text-sm text-bad">{error}</p>}
    </div>
  );
}

/** A to-do without code: handed in with a line and a link, and confirmed by the founder. */
function PlainTodo({ todo, open, founder, act, onClose }: { todo: Rec; open: boolean; founder: boolean; act: Act; onClose: () => void }) {
  const given = todo.handIn as { note?: string; link?: string; at?: string } | undefined;
  const [note, setNote] = useState(given?.note ?? "");
  const [link, setLink] = useState(given?.link ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const status = s(todo.devStatus);
  const last = lastReview(todo);
  const go = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    try {
      await act({ task: todo.id, ...body });
      setNote("");
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Drawer open onClose={onClose} title={`${s(todo.taskKey)} — ${bare(todo)}`} subtitle={<DevStatusBadge status={status} />}>
      <div className="space-y-5 text-sm">
        <p>
          <span className="text-blueprint">Due:</span> {day(todo.dueDate)}
        </p>
        {s(todo.description) && <p className="whitespace-pre-line text-charcoal">{s(todo.description)}</p>}
        {s(todo.acceptance) && (
          <div>
            <p className="mb-1 text-xs font-semibold text-blueprint">Done means</p>
            <ul className="list-disc space-y-0.5 pl-5">{s(todo.acceptance).split(/\n+/).filter(Boolean).map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        )}
        {last?.comment && <Notice tone={last.decision === "approved" ? "ok" : "warn"}>{`${last.by}: ${last.comment}`}</Notice>}
        {error && <Notice tone="bad">{error}</Notice>}
        {!todo.startedAt && !isDone(todo) ? (
          <StartBox todo={todo} open={open} founder={founder} act={act} />
        ) : (
          <>
            {given && (founder || isDone(todo) || status === "in-review") && (
              <div className="rounded-[var(--radius-sm)] border border-graphite/12 p-4">
                <p className="whitespace-pre-line">{given.note}</p>
                {given.link && (
                  <a className="mt-2 inline-flex items-center gap-1 break-all underline" href={given.link} target="_blank" rel="noreferrer">
                    {given.link} <ExternalLink className="size-3 shrink-0" />
                  </a>
                )}
              </div>
            )}
            {!founder && ["in-progress", "changes"].includes(status) && (
              <div className="space-y-4">
                <Field label="What did you do?" htmlFor="handin-note" required>
                  <Textarea id="handin-note" rows={4} value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
                <Field label="Link" htmlFor="handin-link" help="A document, Figma file or page, if there is one.">
                  <Input id="handin-link" type="url" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
                </Field>
                <Button disabled={busy || !note.trim()} onClick={() => void go({ action: "handIn", note, link })}>
                  Hand in
                </Button>
              </div>
            )}
            {founder && status === "in-review" && <Answer busy={busy} go={go} />}
          </>
        )}
      </div>
    </Drawer>
  );
}

function Answer({ busy, go }: { busy: boolean; go: (body: Record<string, unknown>) => Promise<void> }) {
  const [comment, setComment] = useState("");
  return (
    <div className="space-y-3">
      <Textarea rows={3} aria-label="Comment" placeholder="Comment (needed to ask for changes)" value={comment} onChange={(e) => setComment(e.target.value)} />
      <div className="flex gap-2">
        <Button size="sm" disabled={busy} onClick={() => void go({ action: "answer", ok: true, comment })}>
          Confirm it is done
        </Button>
        <Button size="sm" variant="secondary" disabled={busy || !comment.trim()} onClick={() => void go({ action: "answer", ok: false, comment })}>
          Ask for changes
        </Button>
      </div>
    </div>
  );
}

