"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { PrintShell, A4Page } from "@/components/print/PrintShell";
import { useRates, useSettings } from "@/components/hq/data";
import { Loading } from "@/components/hq/ui";
import { brandOf } from "@/lib/content/industry-brands";
import { DEDICATED, INDUSTRIES, INDUSTRY_ADD_ONS, TIERS, addOnPriceOf, setupFor, tierPrice, type Industry } from "@/lib/content/industries";
import { realEstateWith } from "@/lib/content/real-estate";
import { TERMS } from "@/lib/content/catalog";
import { site } from "@/lib/site";
import { formatINR } from "@/lib/utils";
import { Wordmark } from "../PrintBits";
import { LookBackdrop, LookFonts, LookName, PhoneShot, QrTile, lookOf, lookVars } from "./looks";
import type { Q } from "../util";

/**
 * /hq/print/brochures/industries?industry=clinic&for=…
 * One A4 flyer per industry app, printed on both sides in that app's own look (see looks.tsx).
 * Front: its tagline, three real screens and the QR codes. Back: what it does, who logs in, the five plans (monthly
 * and yearly), the setup and the add-ons. Prices come from the saved Rate Card (Industry apps), so the flyer always
 * matches the website and the quote builder. industry=all prints every flyer in order; side=front|back prints one side.
 */

const INK = "#0d0d0d";
const HEAD = { fontSize: "calc(13pt * var(--l-scale))" };
const PRICE = { fontSize: "calc(14pt * var(--l-scale))" };

/** QR codes (as SVG) for every industry page, drawn once. */
function useQrs(urls: string[]) {
  const [qrs, setQrs] = useState<Record<string, string>>({});
  const key = urls.join("|");
  useEffect(() => {
    let alive = true;
    Promise.all(urls.map(async (u) => [u, await QRCode.toString(u, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: INK, light: "#ffffff" } })] as const)).then((pairs) => alive && setQrs(Object.fromEntries(pairs)));
    return () => {
      alive = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return qrs;
}

export function IndustryFlyers({ q }: { q: Q }) {
  const rates = useRates();
  const { settings } = useSettings();
  const pick = (q.industry ?? "all").trim();
  const list = pick === "all" ? INDUSTRIES : INDUSTRIES.filter((i) => i.id === pick);
  const host = site.website.replace(/\/$/, "");
  const links = list.map((i) => flyerLinks(host, i));
  const qrs = useQrs(links.flatMap((l) => [l.main.url, ...(l.story ? [l.story.url] : [])]));
  if (!rates) return <Loading label="Loading the rate card…" />;

  const preparedFor = (q.for ?? "").trim();
  const side = q.side === "front" || q.side === "back" ? q.side : "both";
  const contact = {
    name: settings.legalName || site.legalName,
    phone: settings.phone || site.contact.phone,
    email: settings.email || site.contact.email,
    web: host.replace(/^https?:\/\//, ""),
  };

  return (
    <PrintShell title="Industry app flyers" back="/hq/printables" toolbar={<span className="text-xs text-blueprint">{list.length} flyer{list.length === 1 ? "" : "s"} · {side === "both" ? "print on both sides" : `${side} only`} · prices from the Rate Card</span>}>
      <LookFonts />
      {list.map((ind, i) => {
        const l = links[i];
        const codes = [{ ...l.main, svg: qrs[l.main.url] ?? "" }, ...(l.story ? [{ ...l.story, svg: qrs[l.story.url] ?? "" }] : [])];
        const url = `${contact.web}/industries/${ind.slug}`;
        return [
          side !== "back" && <FlyerFront key={`${ind.id}-front`} ind={ind} preparedFor={preparedFor} contact={contact} codes={codes} url={url} />,
          side !== "front" && <FlyerBack
            key={`${ind.id}-back`}
            ind={ind}
            rates={rates.industries}
            realEstate={ind.id === "realestate" ? rates.realEstate : undefined}
            gst={!!settings.gstRegistered}
            preparedFor={preparedFor}
            contact={contact}
            code={side === "back" ? codes[0] : undefined}
            url={url}
          />,
        ];
      })}
    </PrintShell>
  );
}

/**
 * Where a flyer's QR codes lead. An industry with a FrameMind OS app (demoUrl under /apps/) gets two: the live demo,
 * where every role can be tried with sample data, and the story of how it was built. Others point to the industry page.
 */
function flyerLinks(host: string, ind: Industry) {
  const app = ind.demoUrl?.startsWith("/apps/") ? ind.demoUrl.replace(/\/?$/, "/") : null;
  if (!app) return { main: { url: `${host}/industries/${ind.slug}`, label: "Scan for details" }, story: null };
  return {
    main: { url: `${host}${app}`, label: "Scan for the live demo" },
    story: ind.storyUrl ? { url: `${host}${ind.storyUrl.replace(/\/?$/, "/")}`, label: "How we build yours" } : null,
  };
}

type Contact = { name: string; phone: string; email: string; web: string };
type Code = { url: string; label: string; svg: string };

/** The side people see first: the app's own cover, three of its real screens and the codes to try it. */
function FlyerFront({ ind, preparedFor, contact, codes, url }: { ind: Industry; preparedFor: string; contact: Contact; codes: Code[]; url: string }) {
  const b = brandOf(ind.id);
  const look = lookOf(ind.id);
  const [left, middle, right] = look.shots;
  const [demo, story] = codes;
  return (
    <A4Page padded={false} className="flex flex-col">
      <div style={lookVars(look)} className="relative flex h-full flex-1 flex-col text-[var(--l-ink)]">
        <LookBackdrop look={look} />
        <div className="relative flex flex-1 flex-col px-[16mm] pt-[14mm]">
          <LookName ind={ind} />
          <h1 className="print-head mt-[8mm] max-w-[176mm]" style={{ fontSize: `calc(${b.tagline.length > 45 ? 32 : 41}pt * var(--l-scale))` }}>{b.tagline}</h1>
          <p className="mt-[4mm] max-w-[150mm] text-[11.5pt] leading-snug text-[var(--l-soft)]">{ind.tagline === b.tagline ? `${ind.who}.` : ind.tagline} With your name, logo and colours, live in 3–4 weeks.</p>
          {preparedFor && <p className="mt-[2.5mm] text-[11pt] font-bold">Prepared for {preparedFor}</p>}
          <div className="mb-[7mm] mt-auto flex items-end justify-center gap-[4mm] pt-[6mm]">
            {[left, middle, right].map((shot, i) => (
              <figure key={shot[0]} className="flex flex-col items-center">
                <PhoneShot app={b.app} look={look} shot={shot} widthMm={i === 1 ? 64 : 50} />
                <figcaption className="mt-[2.5mm] text-[9.5pt] font-semibold">{shot[1]}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <footer className="relative flex items-center gap-[6mm] bg-white px-[16mm] py-[6mm] text-ink">
          <span className="border-[0.5mm] border-[var(--l-deep)]"><QrTile svg={demo.svg} mm={31} /></span>
          <div className="w-[42mm]">
            <p className="print-head text-[var(--l-deep)]" style={{ fontSize: "calc(15pt * var(--l-scale))" }}>{demo.label}</p>
            <p className="mt-[1.5mm] text-[8.5pt] leading-snug text-charcoal">Try every role on your own phone, with sample data.</p>
          </div>
          {story && (
            <div className="w-[25mm] text-center">
              <span className="flex justify-center"><QrTile svg={story.svg} mm={23} /></span>
              <p className="mt-[1mm] text-[7.5pt] font-semibold">{story.label}</p>
            </div>
          )}
          <div className="ml-auto text-right text-[8.5pt] leading-relaxed">
            <span className="inline-block w-[45mm] text-left"><Wordmark mm={34} /></span>
            <p className="mt-[2mm] font-bold">{contact.phone}</p>
            <p className="text-charcoal">{url}</p>
          </div>
        </footer>
      </div>
    </A4Page>
  );
}

/** The side to read: what the app does and what it costs, in the app's colours on white paper. */
function FlyerBack({
  ind,
  rates,
  realEstate,
  gst,
  preparedFor,
  contact,
  code,
  url,
}: {
  ind: Industry;
  rates: Parameters<typeof tierPrice>[0];
  realEstate?: Parameters<typeof realEstateWith>[0];
  gst: boolean;
  preparedFor: string;
  contact: Contact;
  /** printed only when this side is printed on its own */
  code?: Code;
  url: string;
}) {
  const free = rates?.annualFreeMonths ?? 2;
  const branchPct = rates?.branchPercent ?? 50;
  const setup = setupFor(rates, ind.id);
  const developer = realEstate ? realEstateWith(realEstate).plans : null;
  const look = lookOf(ind.id);
  // the city flyer (TradeOS) carries an extra band, so its sections sit a little closer to stay on one A4 page
  // and one without extra sections has room for larger text
  const roomy = !ind.bigger && !ind.pitch && !developer;
  const gap = ind.bigger ? "mt-[4mm]" : roomy ? "mt-[8mm]" : "mt-[5.5mm]";
  return (
    <A4Page padded={false} className={`flex flex-col ${roomy ? "text-[9.8pt]" : "text-[8.8pt]"}`}>
      <div style={lookVars(look)} className="flex flex-1 flex-col">
      {/* header */}
      <header className={`relative flex items-center justify-between gap-6 px-[16mm] text-[var(--l-ink)] ${look.cloth ? "py-[9mm]" : "py-[7mm]"}`}>
        <LookBackdrop look={look} frameMm={4} />
        <span className="relative"><LookName ind={ind} mm={14} /></span>
        <div className="relative flex items-center gap-[5mm]">
          <div className="max-w-[84mm] text-right text-[9.5pt] leading-snug">
            <p className="font-semibold">{ind.who}</p>
            {preparedFor && <p className="mt-[1mm]">Prepared for {preparedFor}</p>}
            {code && <p className="mt-[1mm]">{code.label}</p>}
          </div>
          {code && <QrTile svg={code.svg} mm={24} />}
        </div>
      </header>
      <div className="flex flex-1 flex-col px-[16mm] pb-[10mm] pt-[1mm]">

      {/* what sells this app (the city band below says the same for TradeOS, so it takes the cards' place) */}
      {ind.pitch && !ind.bigger ? (
        <section className="mt-[5mm] grid grid-cols-3 gap-[3mm]">
          {ind.pitch.map((x) => (
            <div key={x.title} className="rounded-[2mm] bg-[var(--l-tint)] p-[3mm]">
              <p className="font-bold leading-snug">{x.title}</p>
              <p className="mt-[1mm] text-[7.5pt] leading-snug text-charcoal">{x.detail}</p>
            </div>
          ))}
        </section>
      ) : null}

      {/* the bigger version we build (TradeOS: a city's own network) */}
      {ind.bigger ? (
        <section className="mt-[5mm] rounded-[2mm] bg-[var(--l-deep)] px-[4mm] py-[3mm] text-white">
          <p className="text-[7.5pt] font-semibold text-white/75">{ind.bigger.eyebrow}</p>
          <div className="mt-[1mm] grid grid-cols-[1.15fr_1fr] gap-[5mm]">
            <div>
              <p className="print-head text-[13pt]">{ind.bigger.title}</p>
              <p className="mt-[1mm] text-[7.5pt] leading-snug text-white/85">{ind.bigger.detail}</p>
            </div>
            <ul className="space-y-[1mm] self-center text-[7.5pt] leading-snug">
              {ind.bigger.points.map((x) => (
                <li key={x}>✓ {x}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* features */}
      <section className={gap}>
        <h2 className="print-head text-[var(--l-deep)]" style={HEAD}>What the app does</h2>
        <div className={`mt-[2mm] grid gap-x-[6mm] gap-y-[2.5mm] ${ind.bigger ? "grid-cols-3" : "grid-cols-2"}`}>
          {ind.features.map((f) => (
            <div key={f.title} className="flex gap-2">
              <span className="mt-[0.3mm] font-bold text-[var(--l-deep)]">✓</span>
              <span>
                <span className="block font-semibold">{f.title}</span>
                <span className={`block leading-snug text-charcoal ${ind.bigger ? "text-[7.5pt]" : ""}`}>{f.detail}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-[2.5mm] text-charcoal">
          <span className="font-semibold text-ink">Everyone gets their own screens:</span> {ind.roles.join(" · ")}
        </p>
      </section>

      {/* plans */}
      <section className={gap}>
        <h2 className="print-head text-[var(--l-deep)]" style={HEAD}>Plans {ind.unit}</h2>
        <div className="mt-[2mm] grid grid-cols-5 gap-[2mm]">
          {TIERS.map((t, i) => {
            const m = tierPrice(rates, ind.id, t.id);
            const yearly = m * (12 - free);
            return (
              <div key={t.id} className={`rounded-[2mm] p-[2.6mm] ${t.badge ? "bg-[var(--l-fill)] text-[var(--l-on-fill)]" : "bg-[var(--l-tint)]"}`}>
                <p className="font-bold leading-tight">{t.name}</p>
                {t.badge ? <p className="text-[7pt] font-semibold">{t.badge}</p> : <p className="text-[7pt]">&nbsp;</p>}
                <p className="print-head mt-[1mm]" style={PRICE}>{formatINR(m)}</p>
                <p className={`text-[7pt] leading-snug ${t.badge ? "" : "text-charcoal"}`}>a month, or<br />{formatINR(yearly)} a year</p>
                <p className="mt-[1.2mm] text-[7.2pt] font-semibold leading-snug">{ind.limits[i]}</p>
                <p className={`mt-[0.8mm] text-[7pt] leading-snug ${t.badge ? "" : "text-charcoal"}`}>
                  {t.storage} storage{t.branchesIncluded > 1 ? ` · ${t.branchesIncluded} branches` : ""}
                </p>
              </div>
            );
          })}
        </div>
        <p className="mt-[1.5mm] text-[7pt] leading-snug text-charcoal">
          Yearly = {12 - free} months&apos; price ({free} months free). <span className="font-semibold text-ink">Over a limit:</span> {ind.overage} · extra storage ₹99 per 10 GB · extra login ₹149. Nothing stops; alerts at 80% and 100%.
        </p>
      </section>

      {/* setup + add-ons */}
      <section className={`${gap} grid grid-cols-2 gap-[6mm]`}>
        <div>
          <h2 className="print-head text-[var(--l-deep)]" style={HEAD}>One-time setup</h2>
          <p className="print-head mt-[1.5mm] text-[var(--l-deep)]" style={{ fontSize: "calc(18pt * var(--l-scale))" }}>{formatINR(setup)}</p>
          <p className="mt-[1.5mm] leading-snug text-charcoal">Your name, logo and colours, your own web address, your data imported, a training session and go-live.</p>
          {!ind.bigger && <p className="mt-[1.5mm] leading-snug text-charcoal">Each extra branch adds {branchPct}% of the plan (Business includes 2, Enterprise 5).</p>}
          <p className="mt-[1.5mm] leading-snug text-charcoal">
            <span className="font-semibold text-ink">Dedicated app</span> on its own servers: build from {formatINR(DEDICATED.buildFrom)}, maintenance from {formatINR(DEDICATED.maintenance[0])} a month, hosting billed separately (managed from {formatINR(DEDICATED.hosting[0].monthly)} a month, or your own cloud).
          </p>
        </div>
        <div>
          <h2 className="print-head text-[var(--l-deep)]" style={HEAD}>Add-ons (one-time)</h2>
          <table className="mt-[1.5mm] w-full">
            <tbody>
              {INDUSTRY_ADD_ONS.filter((a) => !(ind.noOnlinePayments && a.id === "payments")).map((a) => (
                <tr key={a.id} className="border-b border-[var(--l-line)]">
                  <td className="py-[1mm] pr-2">{a.label}</td>
                  <td className="py-[1mm] text-right font-semibold tabular-nums">{formatINR(addOnPriceOf(rates, a.id))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {ind.onQuote.length > 0 && <p className="mt-[1.5mm] text-[7pt] leading-snug text-charcoal">Quoted after a call: {ind.onQuote.join(" · ")}.</p>}
        </div>
      </section>

      {/* real estate: the developer platform too */}
      {developer && (
        <section className="mt-[4mm] rounded-[2mm] bg-[var(--l-tint)] p-[3mm]">
          <p className="font-semibold">Developing a layout, villa project or township? Real Estate Digital Platform — priced per sq ft of the project:</p>
          <p className="mt-[1mm] text-charcoal">
            {developer.map((p) => `${p.name} ₹${p.rate.toFixed(2)}/sq ft (${formatINR(p.min)} – ${formatINR(p.max)})`).join("  ·  ")}
          </p>
        </section>
      )}

      {/* foot */}
      <footer className="mt-auto border-t border-[var(--l-deep)] pt-[3mm]">
        <p className="text-[7pt] leading-snug text-charcoal">
          {gst ? TERMS.tax : TERMS.taxNone} Your data is yours: export it any time, and it is handed over if you stop the plan. Prices from {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}; the final price is confirmed in a written quote.
        </p>
        <div className="mt-[2mm] flex items-center justify-between text-[8pt]">
          <span className="font-bold">{contact.name}</span>
          <span>{[contact.phone, contact.email, url].join("  ·  ")}</span>
        </div>
      </footer>
      </div>
      </div>
    </A4Page>
  );
}
