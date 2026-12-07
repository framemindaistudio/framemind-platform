/**
 * Cloudflare Turnstile on the server: checks the token the website's forms send (src/site/turnstile.ts).
 *
 * Vercel environment variables (both from Cloudflare → Turnstile → the widget for framemindaistudio.com):
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY   the site key (public, used by the browser)
 *   TURNSTILE_SECRET_KEY             the secret key (server only)
 * With no secret key set the check is skipped and the form relies on its honeypot and rate limits, as before.
 */
import "server-only";

export const turnstileOn = () => !!process.env.TURNSTILE_SECRET_KEY?.trim();

/** True when the token is valid, or when Turnstile is off. */
export async function turnstileOk(token: unknown, ip?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  const form = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "local") form.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form, cache: "no-store", signal: AbortSignal.timeout(8000) });
    const j = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!j.success) console.warn("[turnstile] rejected:", (j["error-codes"] ?? []).join(", "));
    return !!j.success;
  } catch (e) {
    // Cloudflare unreachable: let the person through rather than lose a real enquiry; rate limits still apply
    console.error("[turnstile] verify failed, allowing:", e instanceof Error ? e.message : e);
    return true;
  }
}
