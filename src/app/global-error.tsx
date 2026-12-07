"use client";

import { useEffect } from "react";
import { reportClientError } from "@/lib/errors/client";

/**
 * Shown only when the root layout itself fails, so it carries its own document and plain inline styles
 * (the site's CSS and fonts may be what broke). The everyday error page is app/error.tsx.
 */
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => reportClientError(error), [error]);
  const pill = { display: "inline-block", padding: "12px 22px", borderRadius: 999, fontSize: 14, fontWeight: 500, textDecoration: "none", cursor: "pointer" } as const;
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "#171716", color: "#eceae4", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif", textAlign: "center", padding: 24 }}>
        <title>Something went wrong | FrameMind AI Studio</title>
        <main>
          <p style={{ fontFamily: "Menlo, Consolas, monospace", fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: "#c8f135" }}>Error 500</p>
          <h1 style={{ fontSize: "clamp(2rem, 6vw, 3.6rem)", fontWeight: 400, letterSpacing: "-0.045em", margin: "12px 0 0" }}>Something broke on our side.</h1>
          <p style={{ maxWidth: 440, margin: "16px auto 0", fontSize: 15, color: "#9a9890" }}>It isn&apos;t anything you did, and we&apos;ve been told about it. Try again, or reach us on WhatsApp if it keeps happening.</p>
          <div style={{ marginTop: 36, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" onClick={() => retry()} style={{ ...pill, border: 0, background: "#c8f135", color: "#171716" }}>
              Try again
            </button>
            {/* a full page load on purpose: the app's own navigation is what failed */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" style={{ ...pill, border: "1px solid rgba(255,255,255,.2)", color: "#eceae4" }}>
              Go to the homepage
            </a>
            <a href="https://wa.me/918073087576" target="_blank" rel="noopener noreferrer" style={{ ...pill, border: "1px solid rgba(255,255,255,.2)", color: "#eceae4" }}>
              WhatsApp us
            </a>
          </div>
          {error.digest && <p style={{ marginTop: 40, fontFamily: "Menlo, Consolas, monospace", fontSize: 11, letterSpacing: ".18em", textTransform: "uppercase", color: "#8f8d86" }}>Error id {error.digest}</p>}
        </main>
      </body>
    </html>
  );
}
