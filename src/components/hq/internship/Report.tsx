"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { api } from "@/components/hq/data";
import { Panel } from "@/components/hq/ui";
import { buildReport, type CaseStudy } from "@/lib/internship/report";
import { reportDocx } from "@/lib/internship/report-file";
import { site } from "@/lib/site";
import { saveFile } from "./Diary";
import type { Internship } from "./InternshipBoard";

/** The final report's draft as a Word file, gathered from what HQ holds on the day it is downloaded. */
export function Report({ data, founder }: { data: Internship; founder: boolean }) {
  const [missing, setMissing] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const get = async () => {
    setBusy(true);
    setError("");
    try {
      const { caseStudies } = await api<{ caseStudies: CaseStudy[] }>(founder ? "/api/hq/internships" : "/api/hq/internship", { method: "POST", body: JSON.stringify({ action: "report", internship: data.id }) });
      const report = buildReport(data, caseStudies, { name: site.legalName, about: site.description });
      saveFile(reportDocx(report.blocks, `Internship report: ${data.name}`) as BlobPart, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", `Internship-Report_${data.name.split(/\s+/)[0] || "Intern"}.docx`);
      setMissing(report.missing);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The report could not be made.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Final report" subtitle="A Word draft from the to-dos, pull requests, case studies, diary and shared reviews.">
      <Button size="sm" disabled={busy} onClick={() => void get()}>
        <Download className="size-4" /> {busy ? "Gathering…" : "Download the draft"}
      </Button>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
      {missing && (
        <div className="mt-4 text-sm" role="status">
          <h3 className="font-semibold">Still missing from the report</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-charcoal">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-3 text-xs text-blueprint">{founder ? "The intern writes the parts marked in yellow and sets it in the college's format." : "Write the parts marked in yellow yourself, then set it in your college's format. Download it again any time: your own copy stays as it is."}</p>
    </Panel>
  );
}
