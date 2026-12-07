/**
 * Sends a browser-side error to /api/public/client-error (src/lib/errors/report.ts files it).
 * Errors that carry a digest came from the server and were already reported there, so they are skipped.
 */
const sent = new WeakSet<Error>();

export function reportClientError(error: Error & { digest?: string }) {
  if (error.digest || typeof window === "undefined" || sent.has(error)) return;
  sent.add(error);
  try {
    const body = JSON.stringify({ message: `${error.name && error.name !== "Error" ? `${error.name}: ` : ""}${error.message}`, path: window.location.pathname, stack: error.stack?.slice(0, 2000) });
    if (!navigator.sendBeacon?.("/api/public/client-error", new Blob([body], { type: "application/json" }))) {
      void fetch("/api/public/client-error", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    }
  } catch {
    // reporting must never break the error page itself
  }
}
