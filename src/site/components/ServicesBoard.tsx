"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Link } from "@/site/router";
import { ArrowLink, Kicker, MaskLines } from "@/site/components/ui/motion-bits";
import { INDUSTRIES } from "@/lib/content/industries";

/**
 * Home page services: all six on one screen, each tile showing the thing itself instead of an icon.
 * It replaced a timed spotlight that showed one service at a time, so people scrolled past the other five.
 * Nothing here waits for a timer, a click or a scroll position; hover only moves the artwork a little.
 * Artwork: a live client site (WorkSection), our own mark, and real screens of the industry app demos
 * (public/site/services/). The software and automation pictures are drawn examples and claim no results.
 */

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const GLIDE = "transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none";

/* ── artwork ── */

function SiteArt() {
  return (
    <div className={`absolute left-[8%] top-0 w-[112%] overflow-hidden rounded-t-xl bg-white shadow-[0_24px_50px_-18px_rgba(0,0,0,0.6)] sm:left-[7%] sm:w-[98%] ${GLIDE} group-hover:-translate-y-2`}>
      <div className="flex h-4 items-center gap-1 bg-[#eceae4] px-2 sm:h-6 sm:gap-1.5 sm:px-3">
        {[0, 1, 2].map((d) => (
          <span key={d} className="h-1.5 w-1.5 rounded-full bg-[#1b1b19]/25 sm:h-2 sm:w-2" />
        ))}
      </div>
      <img src="/site/work/smartdeal-a2z.webp" alt="" width={1200} height={750} loading="lazy" className="block w-full" />
    </div>
  );
}

function BrandArt() {
  return (
    <div className="absolute inset-0 flex flex-col">
      <div className="flex min-h-0 flex-1 items-center justify-between px-4 sm:px-7">
        <img src="/brand/kit/preview/framemind-icon-on-ink-4k.webp" alt="" width={900} height={900} loading="lazy" className={`h-[64%] max-h-32 w-auto rounded-[22%] ${GLIDE} group-hover:rotate-[-8deg]`} />
        <span className="text-[clamp(3rem,7vw,6.5rem)] leading-none tracking-[-0.06em]">Aa</span>
      </div>
      <div className="flex h-7 sm:h-11">
        {["#171716", "#eceae4", "#d9a35b", "#9a9890"].map((c) => (
          <span key={c} className="flex-1" style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

function AppsArt() {
  const phone = "absolute w-[42%] overflow-hidden rounded-[14px] border-[3px] border-[#171716] bg-[#171716] sm:w-[34%] sm:rounded-[22px] sm:border-[5px]";
  return (
    <>
      <div className={`${phone} left-[2%] top-[16%] -rotate-6 sm:left-[7%] ${GLIDE} group-hover:-translate-x-1.5`}>
        <img src="/site/services/app-basket.webp" alt="" width={400} height={866} loading="lazy" className="block w-full rounded-[10px] sm:rounded-[16px]" />
      </div>
      <div className={`${phone} right-[2%] top-[16%] rotate-6 sm:right-[7%] ${GLIDE} group-hover:translate-x-1.5`}>
        <img src="/site/services/app-table.webp" alt="" width={400} height={866} loading="lazy" className="block w-full rounded-[10px] sm:rounded-[16px]" />
      </div>
      <div className={`${phone} left-[29%] top-0 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.55)] sm:left-[33%] ${GLIDE} group-hover:-translate-y-2`}>
        <img src="/site/services/app-glow.webp" alt="" width={400} height={866} loading="lazy" className="block w-full rounded-[10px] sm:rounded-[16px]" />
      </div>
    </>
  );
}

function SoftwareArt() {
  const cols: [string, string[]][] = [
    ["New", ["Site visit", "Measure room", "Send quote"]],
    ["Making", ["Oak table", "Shop counter"]],
    ["Ready", ["Bookshelf"]],
  ];
  return (
    <div className={`absolute left-4 top-0 flex h-full w-[205%] gap-2 rounded-tl-xl bg-[#262623] p-2.5 sm:left-7 sm:w-[135%] sm:gap-3 lg:w-[96%] sm:p-4 ${GLIDE} group-hover:-translate-x-2`}>
      {cols.map(([name, cards], c) => (
        <div key={name} className="min-w-0 flex-1">
          <p className="text-[11px] text-[#bcbab2] sm:text-[13px]">{name}</p>
          <div className="mt-1.5 space-y-1.5 sm:mt-2.5 sm:space-y-2">
            {cards.map((t) => (
              <p key={t} className={`truncate rounded-md px-2 py-1.5 text-[11px] sm:rounded-lg sm:px-3 sm:py-2.5 sm:text-[13px] ${c === 2 ? "bg-[var(--fm-lime)] text-[#171716]" : "bg-[#3a3a35] text-[#eceae4]"}`}>{t}</p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function AutomationArt() {
  return (
    <div className="absolute inset-x-4 top-0 sm:inset-x-7">
      <p className="w-fit whitespace-nowrap rounded-2xl rounded-tl-sm bg-white px-3 py-2 text-[12px] leading-snug text-[#1b1b19] sm:px-4 sm:py-3 sm:text-[15px]">Hi, price for 50 chairs?</p>
      <ul className={`ml-auto mt-2 w-fit space-y-1 rounded-2xl rounded-tr-sm bg-[#d5f5c6] px-3 py-2 text-[12px] text-[#1b1b19] sm:mt-3 sm:space-y-1.5 sm:px-4 sm:py-3 sm:text-[15px] ${GLIDE} group-hover:-translate-y-1`}>
        {["Quote sent", "Customer saved", "Follow-up set"].map((t) => (
          <li key={t} className="flex items-center gap-1.5 sm:gap-2">
            <Check size={14} className="shrink-0 text-[#1c7a3e]" /> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CoachingArt() {
  return (
    <div className="absolute inset-x-4 bottom-4 sm:inset-x-7 sm:bottom-7">
      <p className="text-[clamp(1.15rem,2.5vw,2.3rem)] leading-[1.08] tracking-[-0.035em]">
        &ldquo;Teach me AI for my <span className={`inline-block rounded-lg bg-[#171716] px-2 pb-1 text-[#d9a35b] ${GLIDE} group-hover:-rotate-3`}>clinic</span>, shop or classroom.&rdquo;
      </p>
    </div>
  );
}

/* ── the six ── */

/** `price` is the fallback; a service with a `rateId` shows its starting price from HQ's live rate card instead. */
type Service = { title: string; line: string; rateId?: string; price: string; to: string; tone: string; span: string; art: ReactNode };

const SERVICES: Service[] = [
  { title: "Websites", line: "Designed from scratch, fast, and built to bring enquiries.", rateId: "websites", price: "From ₹25,000", to: "/pricing", tone: "bg-[#0d4a39] text-[#f1efe9]", span: "lg:col-span-5", art: <SiteArt /> },
  { title: "Industry apps", line: `${INDUSTRIES.length} ready-made apps with your name on them, live in 3 to 4 weeks.`, price: "Monthly plans", to: "/industries", tone: "bg-[#f2b5c6] text-[#171716]", span: "lg:col-span-4", art: <AppsArt /> },
  { title: "Brand systems", line: "Logo, colour and type that work as one.", rateId: "brand", price: "From ₹15,000", to: "/pricing", tone: "bg-[var(--fm-lime)] text-[#171716]", span: "lg:col-span-3", art: <BrandArt /> },
  { title: "Automations", line: "Replies, invoices and follow-ups, handled.", rateId: "automations", price: "From ₹12,000", to: "/pricing", tone: "bg-[#cfcabd] text-[#171716]", span: "lg:col-span-3", art: <AutomationArt /> },
  { title: "Custom software", line: "A tool built exactly for how your business works.", price: "Custom quote", to: "/pricing", tone: "bg-[#171716] text-[#eceae4]", span: "lg:col-span-5", art: <SoftwareArt /> },
  { title: "1:1 AI coaching", line: "One coach, every session. Online or in person.", price: "Ask us", to: "/personal-coaching", tone: "bg-[#d9a35b] text-[#171716]", span: "lg:col-span-4", art: <CoachingArt /> },
];

export default function ServicesBoard({ starts }: { starts?: Record<string, number> }) {
  return (
    <section id="services" className="relative scroll-mt-20 overflow-hidden pb-20 pt-20 md:pb-28 md:pt-28">
      <div className="mx-auto max-w-[1320px] px-3 sm:px-8">
        <div className="flex flex-col justify-between gap-5 px-2 sm:px-0 md:flex-row md:items-end">
          <div>
            <Kicker>What we do</Kicker>
            <MaskLines className="mt-4 text-[clamp(2.1rem,4.2vw,3.9rem)] font-normal leading-[1] tracking-[-0.045em]" lines={["Everything your business", "needs, under one roof."]} />
          </div>
          <ArrowLink to="/pricing">All services and prices</ArrowLink>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-2 sm:gap-3 md:mt-9 lg:grid-cols-12">
          {SERVICES.map((s) => (
            <li key={s.title} className={s.span}>
              <Link
                to={s.to}
                className={`group flex h-[228px] flex-col overflow-hidden rounded-[22px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#171716] sm:h-[330px] sm:rounded-[28px] ${s.tone}`}
              >
                <div className="px-4 pt-4 sm:px-7 sm:pt-6">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-4">
                    <h3 className="text-[1.15rem] leading-tight tracking-[-0.03em] sm:text-[1.65rem]">{s.title}</h3>
                    <p className="text-[13px] font-medium sm:text-[15px]">{s.rateId && starts?.[s.rateId] ? `From ${inr(starts[s.rateId]!)}` : s.price}</p>
                  </div>
                  <p className="mt-1.5 hidden max-w-[38ch] text-[15px] leading-snug sm:block">{s.line}</p>
                </div>
                <div className="relative mt-3 min-h-0 flex-1 sm:mt-5" aria-hidden="true">
                  {s.art}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
