import type { Instrumentation } from "next";

/**
 * Next.js calls this for every error a page, layout or API route throws on the server. The report goes to the log
 * and, once a day per error, to the inbox (src/lib/errors/report.ts).
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const e = err as Error & { digest?: string };
  const { reportError } = await import("@/lib/errors/report");
  await reportError({
    source: "server",
    message: `${e?.name && e.name !== "Error" ? `${e.name}: ` : ""}${e?.message ?? String(err)}`,
    digest: e?.digest,
    // the path only: query strings can carry tokens (papers, downloads)
    path: `${request.path.split("?")[0]} (${context.routeType} ${context.routePath})`,
    method: request.method,
    stack: e?.stack?.split("\n").slice(0, 12).join("\n"),
    userAgent: (request.headers["user-agent"] as string | undefined) ?? undefined,
  });
};
