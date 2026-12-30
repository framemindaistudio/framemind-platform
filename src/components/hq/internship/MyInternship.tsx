"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/form";
import { api } from "@/components/hq/data";
import { Loading, PageHeader, Panel } from "@/components/hq/ui";
import { Notice } from "@/components/hq/sales/bits";
import { InternshipBoard, type Internship } from "./InternshipBoard";

type Answer = { internship: Internship; failed?: string[] };

/** HQ → My Internship: a project intern's home. */
export function MyInternship() {
  const [data, setData] = useState<Internship | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      api<Answer>("/api/hq/internship")
        .then((r) => setData(r.internship))
        .catch((e) => setError(e instanceof Error ? e.message : "Could not load")),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const act = async (body: Record<string, unknown>) => {
    setData((await api<Answer>("/api/hq/internship", { method: "POST", body: JSON.stringify(body) })).internship);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon="GraduationCap" title="My Internship" description={data ? `${data.title}${data.mentor ? `, with ${data.mentor}` : ""}` : undefined} />
      {error ? (
        <Notice tone="bad">{error}</Notice>
      ) : !data ? (
        <Loading />
      ) : (
        <div className="space-y-5">
          {!data.githubUsername && <GithubForm onSaved={setData} />}
          <Notice>The VTU diary opens on this page soon. Until then, write a short note each working day: what you did, hours, what you learned and any problems.</Notice>
          <InternshipBoard data={data} act={act} reload={load} />
        </div>
      )}
    </div>
  );
}

/** Asked once: HQ invites this account to the intern's own repositories. */
function GithubForm({ onSaved }: { onSaved: (i: Internship) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Panel title="Connect your GitHub account" subtitle="HQ invites this account to your repositories. You can enter it only once, so check the spelling.">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            onSaved((await api<Answer>("/api/hq/internship", { method: "POST", body: JSON.stringify({ action: "github", username: name }) })).internship);
          } catch (x) {
            setError(x instanceof Error ? x.message : "That did not work.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Field label="GitHub username" htmlFor="gh-name" className="flex-1">
          <Input id="gh-name" autoComplete="off" autoCapitalize="none" spellCheck={false} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Button type="submit" disabled={busy || !name.trim()}>
          {busy ? "Checking…" : "Save and get invited"}
        </Button>
      </form>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
    </Panel>
  );
}
