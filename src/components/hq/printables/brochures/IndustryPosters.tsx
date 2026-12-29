"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { PrintShell, A4Page } from "@/components/print/PrintShell";
import { useSettings } from "@/components/hq/data";
import { INDUSTRIES, type Industry } from "@/lib/content/industries";
import { brandOf } from "@/lib/content/industry-brands";
import { site } from "@/lib/site";
import { Wordmark } from "../PrintBits";
import type { Q } from "../util";
import { PHONE } from "./PhoneMockup";
import { LookBackdrop, LookFonts, LookName, PhoneShot, QrTile, lookOf, lookVars } from "./looks";

/**
 * /hq/print/brochures/industry-posters?kind=sheet|qr&industry=…
 * - kind=sheet: one A3 portrait sheet for the office wall: every industry app in a grid, each box in the app's own
 *   cover colour and typeface with one of its real screens and a QR code to its page (live demo, story and price).
 * - kind=qr: one A4 poster per industry (or industry=<id>) in the app's look: tagline, its main screen, a large QR code
 *   and the web address. No prices, so it stays right when prices change.
 * Colours, typefaces and screens come from looks.tsx, which follows the apps themselves.
 */

function useQrs(items: { url: string; dark: string }[]) {
  const [qrs, setQrs] = useState<Record<string, string>>({});
  const key = items.map((i) => i.url + i.dark).join("|");
  useEffect(() => {
    let alive = true;
    Promise.all(
      items.map(async (i) => [i.url, await QRCode.toString(i.url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: i.dark, light: "#ffffff" } })] as const),
    ).then((pairs) => alive && setQrs(Object.fromEntries(pairs)));
    return () => {
      alive = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return qrs;
}

export function IndustryPosters({ q }: { q: Q }) {
  const { settings } = useSettings();
  const kind = q.kind === "qr" ? "qr" : "sheet";
  const pick = (q.industry ?? "all").trim();
  const list = kind === "qr" && pick !== "all" ? INDUSTRIES.filter((i) => i.id === pick) : INDUSTRIES;
  const host = site.website.replace(/\/$/, "");
  const web = host.replace(/^https?:\/\//, "");
  const urlOf = (i: Industry) => `${host}/industries/${i.slug}`;
  const qrs = useQrs(list.map((i) => ({ url: urlOf(i), dark: "#0d0d0d" })));
  const contact = { phone: settings.phone || site.contact.phone, email: settings.email || site.contact.email };

  if (kind === "sheet") {
    return (
      <PrintShell title="All industries · A3 sheet" back="/hq/printables" paper="A3" toolbar={<span className="text-xs text-blueprint">A3 portrait · {list.length} industries · print at 100%</span>}>
        <LookFonts />
        <div className="print-page relative flex h-[419.6mm] w-[297mm] flex-col overflow-hidden bg-[#F7F8FC] p-[14mm] text-[#000B2D] shadow-[0_10px_40px_-12px_rgb(0_0_0/0.35)]">
          <header className="flex items-end justify-between gap-6 border-b-2 border-[#000B2D] pb-[5mm]">
            <div>
              <Wordmark mm={54} />
              <h1 className="mt-[6mm] text-[30pt] font-black leading-none tracking-[-0.03em]">Scan your industry. Try the app.</h1>
            </div>
            <p className="max-w-[80mm] text-right text-[9.5pt] leading-snug text-[#000B2D]/70">
              Every app is live with sample data. Try every role on your phone, then see how we build yours in your own name, logo and colours.
            </p>
          </header>

          <section className={`mt-[7mm] grid flex-1 grid-cols-2 gap-[4.5mm] ${list.length > 10 ? "grid-rows-6" : "grid-rows-5"}`}>
            {list.map((ind, n) => {
              const look = lookOf(ind.id);
              const wide = n === 0 && list.length % 2 === 1;
              return (
                <div key={ind.id} style={lookVars(look)} className={`relative overflow-hidden rounded-[3mm] text-[var(--l-ink)] ${wide ? "col-span-2" : ""}`}>
                  <LookBackdrop look={look} frameMm={3} />
                  <div className="absolute inset-0 flex gap-[4.5mm] px-[6mm]">
                    <div className="flex min-w-0 flex-1 flex-col justify-between py-[6mm]">
                      <LookName ind={ind} mm={10.5} />
                      <p className="print-head" style={{ fontSize: `calc(${wide ? 25 : brandOf(ind.id).tagline.length > 42 ? 12.5 : 15}pt * var(--l-scale))` }}>{brandOf(ind.id).tagline}</p>
                      <p className="text-[8.5pt] font-semibold leading-snug">{ind.name}</p>
                    </div>
                    <div className="flex shrink-0 gap-[4mm] self-end">
                      {(wide ? look.shots : [look.shots[1]]).map((shot) => (
                        <PhoneShot key={shot[0]} app={brandOf(ind.id).app} look={look} shot={shot} widthMm={32} crop={106} />
                      ))}
                    </div>
                    <div className="flex shrink-0 flex-col items-center justify-center">
                      <QrTile svg={qrs[urlOf(ind)] ?? ""} mm={33} />
                      <p className="mt-[1.5mm] text-[8.5pt] font-bold">{ind.demoUrl ? "Try the live demo" : "Scan for details"}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          <footer className="mt-[6mm] flex items-center justify-between border-t border-[#000B2D] pt-[3mm] text-[9pt]">
            <span className="font-bold">FrameMind AI Studio · your app, your brand, live in 3–4 weeks</span>
            <span>{[contact.phone, contact.email, web].filter(Boolean).join("  ·  ")}</span>
          </footer>
        </div>
      </PrintShell>
    );
  }

  return (
    <PrintShell title="Industry QR posters" back="/hq/printables" toolbar={<span className="text-xs text-blueprint">A4 · {list.length} poster{list.length === 1 ? "" : "s"} · no prices</span>}>
      <LookFonts />
      {list.map((ind) => {
        const b = brandOf(ind.id);
        const look = lookOf(ind.id);
        return (
          <A4Page key={ind.id} padded={false} className="flex flex-col">
            <div style={lookVars(look)} className="relative flex h-full flex-1 flex-col px-[17mm] pb-[15mm] pt-[16mm] text-[var(--l-ink)]">
              <LookBackdrop look={look} />
              <div className="relative flex flex-1 flex-col">
                <LookName ind={ind} mm={16} />
                <h1 className="print-head mt-[11mm]" style={{ fontSize: `calc(${b.tagline.length > 45 ? 38 : 50}pt * var(--l-scale))` }}>{b.tagline}</h1>
                <div className="mt-auto flex items-center justify-between gap-[8mm] pb-[9mm] pt-[9mm]">
                  {/* the real size of the phone, so a poster on a wall shows the app as it is in the hand */}
                  <PhoneShot app={b.app} look={look} shot={look.shots[1]} widthMm={PHONE.w} />
                  <div className="w-[84mm]">
                    <span className={`block w-fit rounded-[4mm] ${look.cloth ? "border-[0.6mm] border-[var(--l-deep)]" : ""}`}><QrTile svg={qrs[urlOf(ind)] ?? ""} mm={84} /></span>
                    <p className="print-head mt-[6mm]" style={{ fontSize: "calc(23pt * var(--l-scale))" }}>Scan to try {b.name}</p>
                    <p className="mt-[2.5mm] text-[12pt] leading-snug text-[var(--l-soft)]">{ind.demoUrl ? "The live demo, on your own phone. Sample data, every role." : "See what it does and book a demo."}</p>
                    <p className="mt-[5mm] text-[11pt] font-bold">{web}<wbr />/industries/{ind.slug}</p>
                  </div>
                </div>
                <p className="border-t border-current pt-[3.5mm] text-[10.5pt] font-semibold">Your app, with your name, logo and colours. {ind.name}.</p>
              </div>
            </div>
          </A4Page>
        );
      })}
    </PrintShell>
  );
}
