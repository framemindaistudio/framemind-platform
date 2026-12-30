import { NextResponse } from "next/server";
import { apiEditor, apiUser } from "@/lib/hq/auth";
import { apiError } from "@/lib/hq/api";
import { LEADERSHIP } from "@/lib/hq/roles";
import { DevError, GitHubError } from "@/lib/dev/server";
import { allInternships, answerDiary, answerHandIn, openStage, reportFor, saveReview, seePushes } from "@/lib/internship/server";

/** Opening a project writes its repository's documents one by one. */
export const maxDuration = 120;

/**
 * Founder and admin: every internship · POST { action } → open (a project) | answer (a to-do handed in without code) | diary (approve entries, or send one back) |
 * review (a month's marks, as a draft or shared) | seen (direct pushes checked) | report (the case studies for the final report).
 */
export async function GET() {
  const { error } = await apiUser(LEADERSHIP);
  if (error) return error;
  try {
    return NextResponse.json({ internships: await allInternships() });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  const { user, error } = await apiEditor(LEADERSHIP);
  if (error) return error;
  try {
    const b = (await req.json()) as Record<string, unknown>;
    let result: object = {};
    if (b.action === "open") result = await openStage(String(b.internship ?? ""), Number(b.stage), user);
    else if (b.action === "answer") await answerHandIn(String(b.task ?? ""), b.ok === true, String(b.comment ?? ""), user);
    else if (b.action === "diary") await answerDiary(String(b.internship ?? ""), Array.isArray(b.ids) ? [...new Set(b.ids.map(String))] : [], b.ok === true, String(b.comment ?? ""), user);
    else if (b.action === "review") await saveReview(String(b.internship ?? ""), Number(b.stage), b.review && typeof b.review === "object" ? (b.review as Record<string, unknown>) : {}, b.share === true, user);
    else if (b.action === "seen") await seePushes(String(b.internship ?? ""), Number(b.stage), Array.isArray(b.shas) ? b.shas.map(String) : [], user);
    else if (b.action === "report") result = { caseStudies: await reportFor(String(b.internship ?? "")) };
    else return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    return NextResponse.json({ ...result, internships: await allInternships() });
  } catch (e) {
    return fail(e);
  }
}

function fail(e: unknown) {
  if (e instanceof DevError || e instanceof GitHubError) return NextResponse.json({ error: e.message }, { status: e.status });
  return apiError(e);
}
