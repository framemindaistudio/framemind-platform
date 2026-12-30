"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/components/hq/data";
import { EmptyState, Loading, PageHeader } from "@/components/hq/ui";
import { Notice } from "@/components/hq/sales/bits";
import { InternshipBoard, type Internship } from "./InternshipBoard";

type Answer = { internships: Internship[]; webhook?: string; invited?: boolean; failed?: string[] };

/** HQ → Internships: the founder opens each monthly project, reviews and merges, and sees what the intern sees. */
export function Internships() {
  const [list, setList] = useState<Internship[] | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const load = useCallback(
    () =>
      api<Answer>("/api/hq/internships")
        .then((r) => setList(r.internships))
        .catch((e) => setError(e instanceof Error ? e.message : "Could not load")),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const act = async (body: Record<string, unknown>) => {
    setNote("");
    const r = await api<Answer>("/api/hq/internships", { method: "POST", body: JSON.stringify(body) });
    setList(r.internships);
    if (body.action !== "open") return;
    const problems = [
      r.webhook && r.webhook !== "connected" ? `GitHub updates are not connected: ${r.webhook}` : "",
      r.invited === false ? "No GitHub username yet, so nobody was invited. The intern can enter it on My Internship." : "",
      r.failed?.length ? `The invitation failed for: ${r.failed.join(", ")}` : "",
    ].filter(Boolean);
    setNote(["The project is open.", ...problems].join(" "));
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon="GraduationCap" title="Internships" description="Open each monthly project, review the work and merge it. The intern sees the same roadmap on My Internship." />
      {error && <Notice tone="bad">{error}</Notice>}
      {note && <Notice tone="ok">{note}</Notice>}
      {!list ? (
        !error && <Loading />
      ) : !list.length ? (
        <EmptyState icon="GraduationCap" title="No internships yet" description="An internship's roadmap is added to the HQ data first, then it appears here." />
      ) : (
        list.map((i) => (
          <section key={i.id} className="mt-4 space-y-4">
            <div>
              <h2 className="text-lg font-semibold">{i.name}</h2>
              <p className="text-sm text-charcoal">
                {i.title} · {i.githubUsername ? `GitHub: ${i.githubUsername}` : "no GitHub username yet"}
              </p>
            </div>
            <InternshipBoard data={i} founder act={act} reload={load} />
          </section>
        ))
      )}
    </div>
  );
}
