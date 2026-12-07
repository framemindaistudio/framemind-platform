import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/hq/api";
import { reportError } from "@/lib/errors/report";

/**
 * A page that broke in a visitor's browser reports here (app/error.tsx, app/global-error.tsx).
 * POST { message, digest, path, stack }. Public, so it is rate-limited and every field is cut short.
 */
export async function POST(req: Request) {
  if (!rateLimit(`client-error:${clientIp(req)}`, 5, 10 * 60 * 1000) || !rateLimit("client-error:all", 60, 60 * 1000)) {
    return new NextResponse(null, { status: 204 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.message !== "string") return new NextResponse(null, { status: 400 });
  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : undefined);
  await reportError({
    source: "client",
    message: str("message")!,
    digest: str("digest"),
    path: str("path")?.split("?")[0],
    stack: str("stack")?.split("\n").slice(0, 12).join("\n"),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });
  return new NextResponse(null, { status: 204 });
}
