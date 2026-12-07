/**
 * Cloudflare Turnstile for the website's forms, in the browser. Nothing shows for most visitors: the check runs when a
 * form is sent, and a small "verify you are human" box appears at the bottom of the screen only if Cloudflare is unsure.
 * Off until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (with TURNSTILE_SECRET_KEY on the server, src/lib/turnstile.ts).
 */
interface TurnstileApi {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  remove(id: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function load(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("no turnstile")));
    s.onerror = () => {
      loading = null;
      s.remove();
      reject(new Error("turnstile script failed"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

/** A one-time token proving a person sent the form; "" when Turnstile is off or could not run (the server decides). */
export async function turnstileToken(): Promise<string> {
  if (!SITE_KEY || typeof window === "undefined") return "";
  let api: TurnstileApi;
  try {
    api = await load();
  } catch {
    return "";
  }
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2147483000";
  document.body.appendChild(box);
  let id = "";
  try {
    return await new Promise<string>((resolve) => {
      const timer = setTimeout(() => resolve(""), 45_000);
      const done = (t: string) => {
        clearTimeout(timer);
        resolve(t);
      };
      id = api.render(box, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        action: "form",
        callback: (t: string) => done(t),
        "error-callback": () => done(""),
        "expired-callback": () => done(""),
        "timeout-callback": () => done(""),
      });
    });
  } finally {
    try {
      if (id) api.remove(id);
    } catch {}
    box.remove();
  }
}
