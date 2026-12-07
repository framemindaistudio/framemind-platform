/**
 * Error reporting without a third-party tracker. Every error is written to the server log as one JSON line starting
 * "[site-error]" (Vercel → project → Logs, filter by that text), and the first of each kind each day is emailed
 * through Resend when RESEND_API_KEY is set.
 *
 * Vercel environment variables:
 *   ERROR_ALERT_EMAIL   who gets the email; defaults to the studio's contact address. Set it to "off" to log only.
 *
 * Sources: "server" is a page or API route that threw (src/instrumentation.ts, onRequestError); "client" is a page
 * that broke in the visitor's browser (app/error.tsx and app/global-error.tsx post to /api/public/client-error).
 */
import "server-only";
import { createHash } from "node:crypto";
import { esc, mailReady, sendMail } from "@/lib/hq/mail";
import { rateLimit } from "@/lib/hq/api";
import { site } from "@/lib/site";

export interface ErrorReport {
  source: "server" | "client";
  message: string;
  /** Next.js's id for a server error; the same id is shown to the visitor on the error page */
  digest?: string;
  path?: string;
  method?: string;
  /** the first lines of the stack */
  stack?: string;
  userAgent?: string;
}

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);

export async function reportError(r: ErrorReport): Promise<void> {
  const report: ErrorReport = {
    source: r.source,
    message: clip(r.message, 500) || "Unknown error",
    digest: clip(r.digest, 80),
    path: clip(r.path, 300),
    method: clip(r.method, 10),
    stack: clip(r.stack, 2000),
    userAgent: clip(r.userAgent, 300),
  };
  console.error("[site-error]", JSON.stringify({ at: new Date().toISOString(), ...report }));

  const to = (process.env.ERROR_ALERT_EMAIL || site.contact.email).trim();
  if (to === "off" || !mailReady()) return;
  // at most 10 emails an hour from one server instance, whatever happens
  if (!rateLimit("error-mail", 10, 60 * 60 * 1000)) return;
  const day = new Date().toISOString().slice(0, 10);
  const kind = createHash("sha1").update(`${report.source}|${report.path}|${report.message}`).digest("hex").slice(0, 16);
  const where = `${report.method ? `${report.method} ` : ""}${report.path || "(unknown page)"}`;
  const lines: [string, string | undefined][] = [
    ["Where", where],
    ["Source", report.source === "server" ? "Server (page or API)" : "Visitor's browser"],
    ["Error", report.message],
    ["Error id", report.digest],
    ["Browser", report.userAgent],
  ];
  try {
    await sendMail({
      to: [to],
      subject: `Site error: ${report.message.slice(0, 80)}`,
      // Resend sends a given key only once a day, so the same error on the same page emails once a day
      once: `site-error-${kind}-${day}`,
      text: `${lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${report.stack ?? ""}\n\nThe same error on the same page is emailed once a day. Every occurrence is in Vercel → Logs (search "[site-error]").`,
      html: `<div style="font:14px/1.5 Arial,Helvetica,sans-serif;color:#171716">
<p style="font:600 11px/1.4 Menlo,Consolas,monospace;letter-spacing:.16em;text-transform:uppercase;color:#7a7a7a">FrameMind · Site error</p>
<table style="border-collapse:collapse">${lines
        .filter(([, v]) => v)
        .map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#7a7a7a;vertical-align:top">${k}</td><td style="padding:4px 0">${esc(v!)}</td></tr>`)
        .join("")}</table>
${report.stack ? `<pre style="margin-top:16px;padding:12px;background:#f4f3ef;font:12px/1.4 Menlo,Consolas,monospace;white-space:pre-wrap">${esc(report.stack)}</pre>` : ""}
<p style="color:#7a7a7a;font-size:12px">The same error on the same page is emailed once a day. Every occurrence is in Vercel → Logs (search "[site-error]").</p></div>`,
    });
  } catch (e) {
    console.error("[site-error] the alert email could not be sent:", e instanceof Error ? e.message : e);
  }
}
