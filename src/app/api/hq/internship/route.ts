import { NextResponse } from "next/server";
import { apiUser } from "@/lib/hq/auth";
import { apiError, rateLimit } from "@/lib/hq/api";
import { DevError, GitHubError } from "@/lib/dev/server";
import { handIn, myInternship, saveGithub, startTodo } from "@/lib/internship/server";

/**
 * An intern's own internship. GET → roadmap, to-dos, repositories and feedback · POST { action } → start | handIn | github.
 * Whose it is comes from the signed-in login only; every action checks again that the to-do is theirs.
 */
export async function GET() {
  const { user, error } = await apiUser(["intern"]);
  if (error) return error;
  try {
    return NextResponse.json({ internship: await myInternship(user) });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  const { user, error } = await apiUser(["intern"]);
  if (error) return error;
  if (!rateLimit(`internship:${user.username}`, 60, 10 * 60 * 1000)) return NextResponse.json({ error: "Too many requests. Try again in a few minutes." }, { status: 429 });
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const task = String(b.task ?? "");
    let result: { failed?: string[] } = {};
    if (b.action === "start") await startTodo(user, task);
    else if (b.action === "handIn") await handIn(user, task, String(b.note ?? ""), String(b.link ?? ""));
    else if (b.action === "github") result = await saveGithub(user, String(b.username ?? ""));
    else return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    return NextResponse.json({ ...result, internship: await myInternship(user) });
  } catch (e) {
    return fail(e);
  }
}

function fail(e: unknown) {
  if (e instanceof DevError || e instanceof GitHubError) return NextResponse.json({ error: e.message }, { status: e.status });
  return apiError(e);
}
