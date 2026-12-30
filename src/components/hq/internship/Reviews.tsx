"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Overlay";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Panel } from "@/components/hq/ui";
import { Notice } from "@/components/hq/sales/bits";
import { AREAS, PASS, stageFacts, totalOf, type AreaKey, type StageReview } from "@/lib/internship/review";
import { formatDate } from "@/lib/utils";
import type { Act, Internship, StageView } from "./InternshipBoard";

const day = (iso?: string) => (iso ? formatDate(iso, { day: "numeric", month: "short", year: undefined }) : "");

/** The four monthly reviews: the founder marks each one, and the intern reads it once it is shared. */
export function Reviews({ data, founder, act }: { data: Internship; founder: boolean; act: Act }) {
  const [n, setN] = useState<number | null>(null);
  const stages = data.stages.filter((st) => !st.noRepo);
  const picked = stages.find((st) => st.n === n);

  return (
    <Panel title="Monthly reviews" subtitle={founder ? "Marks out of 100. The intern sees a review only after you share it." : `Marks out of 100. ${PASS} or more moves on to the next project.`}>
      <ul className="divide-y divide-graphite/10">
        {stages.map((st) => {
          const r = st.review;
          const canOpen = founder ? !!st.open : r?.state === "shared";
          return (
            <li key={st.n} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm">
              <span className="min-w-0 flex-1 basis-48">
                <span className="block font-medium">{st.title}</span>
                <span className="text-xs text-blueprint">Review on {day(st.reviewDate)}</span>
              </span>
              {r?.state === "shared" ? (
                <>
                  <span className="font-semibold tabular-nums">{totalOf(r)} / 100</span>
                  <Badge tone={totalOf(r) >= PASS ? "ok" : "warn"}>{totalOf(r) >= PASS ? "Moves on" : "One week to fix"}</Badge>
                </>
              ) : r ? (
                <Badge tone="warn">Draft</Badge>
              ) : (
                <Badge tone="outline">{st.open ? "Not reviewed yet" : "Not open yet"}</Badge>
              )}
              {canOpen && (
                <Button size="sm" variant={founder && r?.state !== "shared" ? "primary" : "secondary"} onClick={() => setN(st.n)}>
                  {founder ? (r?.state === "shared" ? "Open or correct" : r ? "Continue the review" : "Write the review") : "Read the review"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {picked && (founder ? <ReviewForm key={picked.n} data={data} stage={picked} act={act} onClose={() => setN(null)} /> : picked.review && <ReadReview r={picked.review} stage={picked} onClose={() => setN(null)} />)}
    </Panel>
  );
}

function ReadReview({ r, stage, onClose }: { r: StageReview; stage: StageView; onClose: () => void }) {
  const total = totalOf(r);
  return (
    <Drawer open onClose={onClose} title={`Review ${stage.n}: ${stage.title}`} subtitle={`${r.by}, ${day(r.sharedAt)}`}>
      <div className="space-y-6 text-sm">
        <div>
          <p className="text-3xl font-bold tabular-nums">
            {total} <span className="text-base font-medium text-blueprint">/ 100</span>
          </p>
          {total < PASS && <p className="mt-1 text-charcoal">Use the first week of the next project to fix the points below.</p>}
        </div>
        <dl className="divide-y divide-graphite/10 border-y border-graphite/10">
          {AREAS.map((a) => (
            <div key={a.key} className="flex justify-between gap-4 py-2">
              <dt>{a.label}</dt>
              <dd className="shrink-0 font-semibold tabular-nums">
                {r.scores[a.key]} / {a.max}
              </dd>
            </div>
          ))}
        </dl>
        {([["What went well", r.good], ["What to improve", r.improve], ["Focus for next month", r.focus]] as const).map(([k, v]) =>
          v ? (
            <div key={k}>
              <h3 className="font-semibold">{k}</h3>
              <p className="mt-1 whitespace-pre-line text-charcoal">{v}</p>
            </div>
          ) : null,
        )}
      </div>
    </Drawer>
  );
}

function ReviewForm({ data, stage, act, onClose }: { data: Internship; stage: StageView; act: Act; onClose: () => void }) {
  const old = stage.review;
  const [scores, setScores] = useState<Partial<Record<AreaKey, string>>>(() => Object.fromEntries(AREAS.map((a) => [a.key, old?.scores[a.key] === undefined ? "" : String(old.scores[a.key])])));
  const [good, setGood] = useState(old?.good ?? "");
  const [improve, setImprove] = useState(old?.improve ?? "");
  const [focus, setFocus] = useState(old?.focus ?? "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const f = stageFacts(stage, data.diary, data.today);
  const given = AREAS.filter((a) => scores[a.key]);
  const total = AREAS.reduce((n, a) => n + (Number(scores[a.key]) || 0), 0);
  const shared = old?.state === "shared";

  const save = async (share: boolean) => {
    setBusy(share ? "share" : "save");
    setError("");
    try {
      await act({ action: "review", internship: data.id, stage: stage.n, share, review: { scores, good, improve, focus } });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work.");
    } finally {
      setBusy("");
    }
  };

  return (
    <Drawer open onClose={onClose} title={`Review ${stage.n}: ${stage.title}`} subtitle={`${data.name}, planned for ${day(stage.reviewDate)}`}>
      <form
        className="space-y-6 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          void save(true);
        }}
      >
        <section className="rounded-[var(--radius-sm)] bg-graphite/5 p-4">
          <h3 className="font-semibold">What HQ recorded</h3>
          <ul className="mt-2 space-y-1 text-charcoal">
            <li>
              {f.done} of {f.total} to-dos finished, {f.pulls} pull {f.pulls === 1 ? "request" : "requests"} merged
            </li>
            <li>{f.late.length ? `Handed in late or overdue: ${f.late.join(", ")}` : "Nothing handed in late"}</li>
            <li>{f.sentBack ? `You asked for changes on ${f.sentBack}` : "No changes were asked for"}</li>
            <li>
              Diary: {f.diaryDays} {f.diaryDays === 1 ? "day" : "days"}, {f.hours} hours{f.noEntry ? `, ${f.noEntry} without an entry` : ""}
            </li>
          </ul>
        </section>

        <fieldset className="space-y-3">
          <legend className="mb-3 font-semibold">Marks</legend>
          {AREAS.map((a) => (
            <div key={a.key} className="flex items-center justify-between gap-4">
              <label htmlFor={`mark-${a.key}`}>{a.label}</label>
              <span className="flex shrink-0 items-center gap-2">
                <Input id={`mark-${a.key}`} type="number" inputMode="numeric" min={0} max={a.max} step={1} className="w-20 text-right tabular-nums" value={scores[a.key] ?? ""} onChange={(e) => setScores({ ...scores, [a.key]: e.target.value })} />
                <span className="w-10 text-blueprint">/ {a.max}</span>
              </span>
            </div>
          ))}
          <p className="flex flex-wrap items-baseline justify-between gap-2 border-t border-graphite/15 pt-3" aria-live="polite">
            <span className="text-charcoal">{given.length < AREAS.length ? `${given.length} of ${AREAS.length} areas marked` : total >= PASS ? "Moves on to the next project" : `Under ${PASS}: the first week of the next project is for fixing it`}</span>
            <span className="text-lg font-bold tabular-nums">{total} / 100</span>
          </p>
        </fieldset>

        <Field label="What went well" htmlFor="review-good">
          <Textarea id="review-good" rows={4} maxLength={3000} value={good} onChange={(e) => setGood(e.target.value)} />
        </Field>
        <Field label="What to improve" htmlFor="review-improve">
          <Textarea id="review-improve" rows={4} maxLength={3000} value={improve} onChange={(e) => setImprove(e.target.value)} />
        </Field>
        <Field label="Focus for next month" htmlFor="review-focus" help="Optional. The final report leaves this out.">
          <Textarea id="review-focus" rows={2} maxLength={3000} value={focus} onChange={(e) => setFocus(e.target.value)} />
        </Field>
        {error && <Notice tone="bad">{error}</Notice>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!!busy}>
            {busy === "share" ? "Saving…" : shared ? "Save the correction" : "Share with the intern"}
          </Button>
          {!shared && (
            <Button type="button" variant="secondary" disabled={!!busy} onClick={() => void save(false)}>
              {busy === "save" ? "Saving…" : "Save as draft"}
            </Button>
          )}
        </div>
        <p className="text-xs text-blueprint">{shared ? "The intern sees the corrected review at once." : "A draft is visible only to you. The intern sees the marks and your words after you share it."}</p>
      </form>
    </Drawer>
  );
}
