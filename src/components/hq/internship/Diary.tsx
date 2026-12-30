"use client";

import { useState } from "react";
import { Download, FileText, Pencil, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Overlay";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api } from "@/components/hq/data";
import { Panel } from "@/components/hq/ui";
import { Notice } from "@/components/hq/sales/bits";
import { draftFor, forDownload, isReady, KINDS, missingDays, VTU_SKILLS, type DiaryEntry, type Kind } from "@/lib/internship/diary";
import { claudeGuide, dayName, diaryXlsx } from "@/lib/internship/diary-file";
import { formatDate } from "@/lib/utils";
import type { Act, Internship } from "./InternshipBoard";

const short = (iso: string) => `${dayName(iso)} ${formatDate(iso, { day: "numeric", month: "short", year: undefined })}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function saveFile(data: BlobPart, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function Status({ e }: { e: DiaryEntry }) {
  if (e.status === "changes") return <Badge tone="bad">Needs changes</Badge>;
  if (e.kind !== "work") return <Badge tone="outline">{KINDS[e.kind]}</Badge>;
  if (e.status === "approved") return <Badge tone="ok">Approved</Badge>;
  if (e.needsApproval) return <Badge tone="warn">Waiting for approval</Badge>;
  return <Badge tone="info">Ready</Badge>;
}

/** The daily diary for the college: the intern writes it, the founder approves it, and it comes out as VTU's Excel file. */
export function Diary({ data, founder, act, reload }: { data: Internship; founder: boolean; act: Act; reload: () => Promise<unknown> }) {
  const [date, setDate] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const entries = data.diary;
  const missing = missingDays(entries, data.startDate, data.endDate, data.today);
  const running = data.today >= data.startDate && data.today <= data.endDate;
  const todayDone = entries.some((e) => e.date === data.today);
  const waiting = entries.filter((e) => e.status === "saved");
  const shown = all ? entries : entries.slice(0, 6);
  const picked = date === null ? undefined : entries.find((e) => e.date === date);

  const approveAll = async () => {
    setBusy(true);
    setError("");
    try {
      await act({ action: "diary", internship: data.id, ids: waiting.map((e) => e.id), ok: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Internship diary"
      subtitle={founder ? "Late and corrected entries need your approval before they can be downloaded." : "One entry for each working day, written the same day."}
      action={
        founder ? (
          waiting.length ? (
            <Button size="sm" disabled={busy} onClick={() => void approveAll()}>
              {busy ? "Approving…" : `Approve ${plural(waiting.length, "entry", "entries")}`}
            </Button>
          ) : undefined
        ) : running ? (
          <Button size="sm" variant={todayDone ? "secondary" : "primary"} onClick={() => setDate(data.today)}>
            {todayDone ? "Open today's entry" : "Write today's entry"}
          </Button>
        ) : undefined
      }
    >
      {error && (
        <Notice tone="bad" className="mb-4">
          {error}
        </Notice>
      )}
      {data.today < data.startDate ? (
        <p className="text-sm text-blueprint">The diary opens on {formatDate(data.startDate)}, the first day.</p>
      ) : (
        <div className="space-y-5">
          {missing.length > 0 && (
            <div>
              <p className="text-sm font-semibold">
                {plural(missing.length, "day has", "days have")} no entry
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {missing.slice(-12).map((d) =>
                  founder ? (
                    <Badge key={d} tone="warn">
                      {short(d)}
                    </Badge>
                  ) : (
                    <Button key={d} size="sm" variant="secondary" onClick={() => setDate(d)}>
                      {short(d)}
                    </Button>
                  ),
                )}
              </div>
              {!founder && <p className="mt-2 text-xs text-blueprint">More than 2 days late needs {data.mentor || "the founder"}&apos;s approval. On leave or a holiday? Say so in the entry.</p>}
            </div>
          )}

          {entries.length ? (
            <div>
              <ul className="divide-y divide-graphite/10">
                {shown.map((e) => (
                  <li key={e.id}>
                    <button className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-left text-sm hover:bg-paper" onClick={() => setDate(e.date)}>
                      <span className="w-24 shrink-0 font-medium tabular-nums">{short(e.date)}</span>
                      <span className="order-last min-w-0 basis-full truncate text-charcoal sm:order-none sm:flex-1 sm:basis-0">{e.status === "changes" && e.comment ? e.comment : e.summary || KINDS[e.kind]}</span>
                      {e.downloadedAt && <span className="text-xs text-blueprint">Downloaded</span>}
                      <Status e={e} />
                    </button>
                  </li>
                ))}
              </ul>
              {entries.length > 6 && (
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => setAll(!all)}>
                  {all ? "Show fewer" : `Show all ${entries.length}`}
                </Button>
              )}
            </div>
          ) : (
            <p className="text-sm text-blueprint">{founder ? "No entries yet." : "No entries yet. Write the first one at the end of today."}</p>
          )}

          {entries.some(isReady) && <Files data={data} founder={founder} reload={reload} />}
        </div>
      )}
      {date !== null &&
        (founder ? (
          picked && <FounderEntry key={date} e={picked} internship={data.id} act={act} onClose={() => setDate(null)} />
        ) : (
          <EntryForm key={date} date={date} old={picked} data={data} act={act} onClose={() => setDate(null)} />
        ))}
    </Panel>
  );
}

/** The Excel file and the instructions for the intern's own Claude. */
function Files({ data, founder, reload }: { data: Internship; founder: boolean; reload: () => Promise<unknown> }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const first = data.name.split(/\s+/)[0] || "Intern";
  const file = `Diary_${first}.xlsx`;
  const fresh = forDownload(data.diary, { onlyNew: true }).length;

  const get = async (want: { onlyNew?: boolean; from?: string; to?: string }) => {
    setBusy(true);
    setError("");
    try {
      // the founder's copy leaves the intern's "new" marks alone
      const rows = founder ? forDownload(data.diary, want) : (await api<{ entries: DiaryEntry[] }>("/api/hq/internship", { method: "POST", body: JSON.stringify({ action: "diaryDownload", ...want }) })).entries;
      if (!rows.length) throw new Error("There are no finished entries between those dates.");
      saveFile(diaryXlsx(rows, first) as BlobPart, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", file);
      if (!founder) await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "The file could not be made.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="border-t border-graphite/10 pt-4">
      <h3 className="text-sm font-semibold">Excel file for VTU</h3>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        {!founder && (
          <Button size="sm" disabled={busy || !fresh} onClick={() => void get({ onlyNew: true })}>
            <Download className="size-4" /> {fresh ? `Download ${plural(fresh, "new entry", "new entries")}` : "No new entries"}
          </Button>
        )}
        <div className="grid w-full grid-cols-2 gap-3 sm:w-auto">
          <Field label="From" htmlFor="diary-from">
            <Input id="diary-from" type="date" min={data.startDate} max={data.endDate} value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To" htmlFor="diary-to">
            <Input id="diary-to" type="date" min={data.startDate} max={data.endDate} value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
        </div>
        <Button size="sm" variant="secondary" disabled={busy} onClick={() => void get({ from, to })}>
          {from || to ? "Download these dates" : "Download everything"}
        </Button>
      </div>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
      {!founder && (
        <p className="mt-3 text-xs text-charcoal">
          Give the file to your own Claude together with{" "}
          <button className="inline-flex items-center gap-1 font-semibold underline" onClick={() => saveFile(claudeGuide(file), "text/markdown;charset=utf-8", "Fill-VTU-Diary.md")}>
            <FileText className="size-3.5" /> these instructions
          </button>
          . Sign in to VTU yourself, and check each entry there.
        </p>
      )}
    </div>
  );
}

function EntryForm({ date, old, data, act, onClose }: { date: string; old?: DiaryEntry; data: Internship; act: Act; onClose: () => void }) {
  const [draft] = useState(() => (old ? null : draftFor(date, data.stages.flatMap((st) => st.todos), data.name)));
  const [kind, setKind] = useState<Kind>(old?.kind ?? "work");
  const [hours, setHours] = useState(old?.hours ? String(old.hours) : "");
  const [summary, setSummary] = useState(old?.summary ?? draft?.summary ?? "");
  const [links, setLinks] = useState((old?.links ?? draft?.links ?? []).join("\n"));
  const [skills, setSkills] = useState<string[]>(old?.skills ?? []);
  const [other, setOther] = useState("");
  const [learnings, setLearnings] = useState(old?.learnings ?? "");
  const [blockers, setBlockers] = useState(old?.blockers ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(false);

  const locked = old?.status === "approved";
  const work = kind === "work";
  const typed = other.split(",").map((k) => k.trim()).filter(Boolean);
  const has = (k: string) => skills.some((x) => x.toLowerCase() === k.toLowerCase());
  const addOther = () => {
    setSkills([...skills, ...typed.filter((k) => !has(k))]);
    setOther("");
  };
  const own = skills.filter((k) => !VTU_SKILLS.includes(k));

  const go = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError("");
    try {
      await act(body);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "That did not work.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer open onClose={onClose} title={formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} subtitle={old ? <Status e={old} /> : "New entry"}>
      {locked ? (
        <Read e={old} />
      ) : (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            void go({ action: "diarySave", entry: { date, kind, hours, summary, links, skills: [...skills, ...typed], learnings, blockers } });
          }}
        >
          {old?.status === "changes" && old.comment && <Notice tone="warn">{`Please change: ${old.comment}`}</Notice>}
          {old?.downloadedAt && <Notice>You have already downloaded this entry. If it is on the VTU site, correct it there too.</Notice>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="This day was" htmlFor="diary-kind">
              <Select id="diary-kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
                <option value="work">A working day</option>
                <option value="leave">Leave</option>
                <option value="holiday">A holiday</option>
              </Select>
            </Field>
            {work && (
              <Field label="Hours worked" htmlFor="diary-hours" required help="For example 6.5">
                <Input id="diary-hours" type="number" inputMode="decimal" min={1} max={24} step={0.25} required value={hours} onChange={(e) => setHours(e.target.value)} />
              </Field>
            )}
          </div>
          {work ? (
            <>
              <Field label="What did you do?" htmlFor="diary-summary" required help={draft?.summary ? "HQ filled in what it saw that day. Correct it and add the rest in your own words." : "What you worked on, in your own words. No names or phone numbers."}>
                <Textarea id="diary-summary" rows={5} maxLength={2000} required value={summary} onChange={(e) => setSummary(e.target.value)} />
              </Field>
              <Field label="What did you learn?" htmlFor="diary-learnings" required>
                <Textarea id="diary-learnings" rows={4} maxLength={2000} required value={learnings} onChange={(e) => setLearnings(e.target.value)} />
              </Field>
              <fieldset>
                <legend className="annot mb-1.5 text-charcoal">Skills used</legend>
                <div className="flex flex-wrap gap-2">
                  {VTU_SKILLS.map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={has(k)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium ${has(k) ? "border-graphite bg-graphite text-paper" : "border-graphite/25 text-charcoal hover:border-graphite"}`}
                      onClick={() => setSkills(has(k) ? skills.filter((x) => x.toLowerCase() !== k.toLowerCase()) : [...skills, k])}
                    >
                      {k}
                    </button>
                  ))}
                  {own.map((k) => (
                    <button key={k} type="button" aria-label={`Remove ${k}`} className="inline-flex items-center gap-1 rounded-full border border-graphite bg-graphite px-3 py-1.5 text-xs font-medium text-paper" onClick={() => setSkills(skills.filter((x) => x !== k))}>
                      {k} <X className="size-3" />
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex items-start gap-2">
                  <Input
                    aria-label="Another skill"
                    placeholder="Another skill, such as Figma"
                    maxLength={200}
                    value={other}
                    onChange={(e) => setOther(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addOther();
                      }
                    }}
                  />
                  <Button type="button" size="sm" variant="secondary" disabled={!typed.length} onClick={addOther}>
                    Add
                  </Button>
                </div>
                <p className="mt-1 text-xs text-blueprint">The buttons are names from VTU&apos;s own list. VTU may not have a skill you type yourself, so choose at least one button too.</p>
              </fieldset>
              <Field label="Links" htmlFor="diary-links" help="One on each line, if there are any: pull request, Figma file, page.">
                <Textarea id="diary-links" rows={2} value={links} onChange={(e) => setLinks(e.target.value)} />
              </Field>
              <Field label="Any problems?" htmlFor="diary-blockers" help="Anything that slowed you down. Leave it empty if nothing did.">
                <Textarea id="diary-blockers" rows={2} maxLength={1000} value={blockers} onChange={(e) => setBlockers(e.target.value)} />
              </Field>
            </>
          ) : (
            <Field label="Note" htmlFor="diary-summary" help="Optional. This day stays out of the Excel file.">
              <Input id="diary-summary" maxLength={300} value={summary} onChange={(e) => setSummary(e.target.value)} />
            </Field>
          )}
          {error && <Notice tone="bad">{error}</Notice>}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? "Saving…" : "Save entry"}
            </Button>
            {old && old.status === "saved" && !old.downloadedAt && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => (removing ? void go({ action: "diaryRemove", date }) : setRemoving(true))}>
                {removing ? "Press again to remove this day" : "Remove"}
              </Button>
            )}
          </div>
        </form>
      )}
    </Drawer>
  );
}

/** An entry as it goes to VTU. */
function Read({ e }: { e: DiaryEntry }) {
  const part = (label: string, value: React.ReactNode) =>
    value ? (
      <div>
        <p className="mb-1 text-xs font-semibold text-blueprint">{label}</p>
        <div className="whitespace-pre-line break-words">{value}</div>
      </div>
    ) : null;
  return (
    <div className="space-y-4 text-sm">
      {part("Hours", e.kind === "work" ? e.hours : "")}
      {part(e.kind === "work" ? "Work summary" : "Note", e.summary)}
      {part("What was learned", e.learnings)}
      {part("Skills", e.skills.join(", "))}
      {part(
        "Links",
        e.links.length
          ? e.links.map((l) => (
              <a key={l} className="block break-all underline" href={l} target="_blank" rel="noreferrer">
                {l}
              </a>
            ))
          : "",
      )}
      {part("Problems", e.blockers)}
      {e.approvedBy && <p className="text-xs text-blueprint">Approved by {e.approvedBy}. Approved entries are locked.</p>}
    </div>
  );
}

function FounderEntry({ e, internship, act, onClose }: { e: DiaryEntry; internship: string; act: Act; onClose: () => void }) {
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const answer = async (ok: boolean) => {
    setBusy(true);
    setError("");
    try {
      await act({ action: "diary", internship, ids: [e.id], ok, comment });
      onClose();
    } catch (x) {
      setError(x instanceof Error ? x.message : "That did not work.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Drawer open onClose={onClose} title={formatDate(e.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })} subtitle={<Status e={e} />}>
      <div className="space-y-5">
        <Read e={e} />
        {e.status === "changes" ? (
          <Notice tone="warn">{`You asked for: ${e.comment ?? ""}`}</Notice>
        ) : (
          <div className="space-y-3 border-t border-graphite/10 pt-4">
            <Textarea rows={3} aria-label="What needs changing" placeholder="What needs changing" maxLength={1000} value={comment} onChange={(x) => setComment(x.target.value)} />
            {error && <Notice tone="bad">{error}</Notice>}
            <div className="flex flex-wrap gap-2">
              {e.status === "saved" && (
                <Button size="sm" disabled={busy} onClick={() => void answer(true)}>
                  Approve
                </Button>
              )}
              <Button size="sm" variant="secondary" disabled={busy || !comment.trim()} onClick={() => void answer(false)}>
                <Pencil className="size-3.5" /> Ask for changes
              </Button>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}
