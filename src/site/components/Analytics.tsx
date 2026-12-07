"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { Link } from "@/site/router";

/**
 * Google Analytics 4 for the public website only (it is rendered by the (site) layout, so HQ, papers to sign and
 * certificate checks are never measured), and only after the visitor accepts it in the cookie banner. Until then no
 * Google script loads and no cookie is set. The choice is kept in localStorage ("fm-consent") and can be changed from
 * "Cookie settings" in the footer, which sends the "fm:cookie-settings" event.
 * Page changes between site pages are counted by GA4's enhanced measurement, so no extra code runs on navigation.
 * NEXT_PUBLIC_GA_ID overrides the stream's ID; set it to "off" to switch measuring (and the banner) off.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-NY0SV0RT9P";
const KEY = "fm-consent";
export const COOKIE_SETTINGS_EVENT = "fm:cookie-settings";

type Choice = "granted" | "denied";
const CHANGE = "fm:consent-change";
/** for browsers that block localStorage: the choice then lasts until the page is reloaded */
let unsaved: Choice | null = null;

function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : unsaved;
  } catch {
    return unsaved;
  }
}

/** Stops GA on this page and removes its cookies, for a visitor who withdraws consent. */
function stopAnalytics() {
  (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = true;
  const host = location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) {
    const name = c.split("=")[0].trim();
    if (!/^_ga/.test(name)) continue;
    for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
}

/** The stored choice, kept in step across tabs ("storage") and within this tab (CHANGE). */
function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE, cb);
  };
}

export function Analytics() {
  // "pending" on the server and in the first render, so the banner never flashes for someone who already chose
  const choice = useSyncExternalStore<Choice | null | "pending">(subscribe, readChoice, () => "pending");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const show = () => setSettingsOpen(true);
    window.addEventListener(COOKIE_SETTINGS_EVENT, show);
    return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, show);
  }, []);

  if (GA_ID === "off") return null;
  const open = choice === null || settingsOpen;

  const decide = (c: Choice) => {
    if (c === "denied" && choice === "granted") stopAnalytics();
    unsaved = c;
    try {
      localStorage.setItem(KEY, c);
    } catch {}
    window.dispatchEvent(new Event(CHANGE));
    setSettingsOpen(false);
  };

  return (
    <>
      {choice === "granted" && process.env.NODE_ENV === "production" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
          </Script>
        </>
      )}
      {open && (
        <div role="dialog" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[440px] rounded-[22px] border border-white/10 bg-[#171716] p-5 text-[#eceae4] shadow-2xl sm:left-5 sm:right-auto sm:mx-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9a9890]">Cookies</p>
          <p className="mt-2 text-[14px] leading-relaxed text-[#d6d4cd]">
            We&apos;d like to use Google Analytics cookies to see which pages are useful. They never tell us who you are, and nothing loads unless you say yes.{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-white">
              Privacy
            </Link>
          </p>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={() => decide("granted")} className="rounded-full bg-[#c8f135] px-5 py-2.5 text-[14px] font-medium text-[#171716] transition-transform hover:-translate-y-0.5">
              Accept
            </button>
            <button type="button" onClick={() => decide("denied")} className="rounded-full border border-white/20 px-5 py-2.5 text-[14px] font-medium transition-colors hover:border-white/50">
              Decline
            </button>
          </div>
        </div>
      )}
    </>
  );
}
