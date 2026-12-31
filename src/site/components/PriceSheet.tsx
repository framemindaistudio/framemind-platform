"use client";

import { ArrowRight, ArrowUpRight, Camera, Code2, Globe, Layers, LayoutGrid, Package, Palette, Share2, Video, Zap } from "lucide-react";
import { Link } from "@/site/router";
import type { ServiceDef, ServiceId } from "@/lib/content/site-pricing";
import { inr } from "@/lib/content/packaging";

/**
 * The top of /pricing: everything the studio does and what it costs, on one sheet, so a visitor gets it in one look.
 * Each service shows three real prices. They are looked up in the rate card by option id (never typed here), so a price
 * saved in HQ shows here too; an option that was removed in HQ simply drops off the sheet.
 */
type Pick3 = { group: string; ids: string[]; before?: string; after?: string };
type Row = { label: string; price: number };

const CELLS: { id: ServiceId; name: string; line: string; icon: typeof Globe; picks: Pick3[] }[] = [
  { id: "websites", name: "Websites", line: "Custom design, built for you.", icon: Globe, picks: [{ group: "pages", ids: ["p0", "p1", "p2"] }] },
  { id: "brand", name: "Brand identity", line: "Logo, guidelines, stationery.", icon: Palette, picks: [{ group: "logo", ids: ["l1", "l2"], before: "Logo, " }, { group: "guidelines", ids: ["g2"], before: "Guidelines, " }] },
  { id: "software", name: "Software", line: "Web and mobile apps.", icon: Code2, picks: [{ group: "apptype", ids: ["at4", "at1", "at2"] }] },
  { id: "automations", name: "Automations", line: "Repeat work, done by itself.", icon: Zap, picks: [{ group: "workflows", ids: ["w1", "w2", "w3"] }] },
  { id: "social", name: "Social media", line: "Posts and reels every month.", icon: Share2, picks: [{ group: "package", ids: ["pk1", "pk2", "pk3"], after: " plan" }] },
  { id: "photography", name: "Photography", line: "Products, people and events.", icon: Camera, picks: [{ group: "package", ids: ["pk1", "pk2", "pk3"] }] },
  { id: "videography", name: "Videography", line: "Reels and company films.", icon: Video, picks: [{ group: "package", ids: ["pk1", "pk2", "pk3"] }] },
];

/** The sheet's narrower wording: no brackets, no dashes. */
const short = (s: string) => s.replace(/\s*\([^)]*\)/g, "").replace(/\s+—\s+/g, ", ").replace(/^(.*, )Standard$/, "$1standard");

function rowsOf(service: ServiceDef | undefined, picks: Pick3[]): Row[] {
  return picks.flatMap((p) => {
    const options = service?.groups.find((g) => g.id === p.group)?.options ?? [];
    return p.ids.flatMap((id) => {
      const o = options.find((x) => x.id === id);
      return o && o.price > 0 ? [{ label: short(`${p.before ?? ""}${o.label}${p.after ?? ""}`), price: o.price }] : [];
    });
  });
}

const CELL = "group flex h-full w-full items-center gap-4 bg-[#f6f5f1] px-4 py-3.5 text-left font-normal text-[#1b1b19] transition-colors duration-200 hover:bg-[var(--fm-lime)] focus-visible:relative focus-visible:z-10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-[#1b1b19] sm:flex-col sm:items-stretch sm:gap-0 sm:p-6";

function CellBody({ name, line, icon: Icon, rows, unit, away }: { name: string; line: string; icon: typeof Globe; rows: Row[]; unit: string; away?: boolean }) {
  const from = rows.length ? Math.min(...rows.map((r) => r.price)) : 0;
  const Arrow = away ? ArrowUpRight : ArrowRight;
  return (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-3.5 sm:flex-none">
        <Icon size={26} strokeWidth={1.6} aria-hidden className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-[1.25rem] font-medium leading-tight tracking-[-0.03em] sm:text-[1.6rem]">{name}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-[#55534d] group-hover:text-[#1b1b19] sm:hidden">{line}</span>
        </span>
        <Arrow size={20} aria-hidden className="hidden shrink-0 transition-transform group-hover:translate-x-1 sm:block" />
      </span>
      <span className="mt-2.5 hidden text-[15px] leading-snug text-[#55534d] group-hover:text-[#1b1b19] sm:block">{line}</span>

      {/* phone: only where it starts */}
      {from > 0 && (
        <span className="shrink-0 text-right sm:hidden">
          <span className="block text-[12px] text-[#55534d] group-hover:text-[#1b1b19]">from</span>
          <span className="block text-[1.1rem] font-medium tabular-nums tracking-[-0.02em]">{inr(from)}{unit && <span className="text-[12px] font-normal">{unit}</span>}</span>
        </span>
      )}

      {/* larger screens: three real prices */}
      <span className="mt-auto hidden pt-4 sm:block">
        {rows.map((r) => (
          <span key={r.label} className="flex items-baseline justify-between gap-3 border-t border-[#1b1b19]/12 py-2 last:pb-0">
            <span className="text-[15px] leading-snug">{r.label}</span>
            <span className="shrink-0 text-[17px] font-medium tabular-nums tracking-[-0.02em]">{inr(r.price)}{unit && <span className="text-[12px] font-normal">{unit}</span>}</span>
          </span>
        ))}
      </span>
    </>
  );
}

export default function PriceSheet({ services, packaging, bundleTop, appsFrom, gst, onPick }: {
  services: ServiceDef[];
  packaging: { name: string; from: number }[];
  bundleTop: number;
  appsFrom: number;
  gst: string;
  onPick: (id: ServiceId) => void;
}) {
  return (
    <section className="fm-dark relative overflow-hidden pt-[96px] sm:pt-[108px]" aria-label="Services and prices">
      <div className="mx-auto max-w-[1400px] px-4 pb-12 sm:px-8 md:pb-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h1 className="text-[clamp(2.2rem,4.6vw,4.1rem)] font-normal leading-[0.98] tracking-[-0.05em]">
            Everything we do, <span className="text-[var(--fm-lime)]">and what it costs.</span>
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-[#b9b7af] lg:shrink-0 lg:max-w-[21rem]">Pick a service to build your own quote and download it as a PDF.{gst}</p>
        </div>

        <div className="mt-6 overflow-hidden rounded-[24px] bg-[#1b1b19]/15 md:mt-8 md:rounded-[32px]">
          <ul className="grid gap-px bg-[#cfccc3] sm:grid-cols-2 lg:grid-cols-4">
            {CELLS.map((c) => {
              const service = services.find((s) => s.id === c.id);
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => onPick(c.id)} className={CELL}>
                    <CellBody name={c.name} line={c.line} icon={c.icon} rows={rowsOf(service, c.picks)} unit={service?.unit === "month" ? "/mo" : ""} />
                  </button>
                </li>
              );
            })}
            <li>
              <Link to="/packaging" className={CELL}>
                <CellBody name="Packaging" line="Labels, pouches and boxes." icon={Package} rows={packaging.slice(0, 3).map((t) => ({ label: t.name, price: t.from }))} unit="" away />
              </Link>
            </li>
          </ul>
          <div className="grid gap-px border-t border-[#34342f] bg-[#34342f] text-[#eceae4] md:grid-cols-2">
            <button type="button" onClick={() => onPick("bundle")} className="group flex items-center gap-4 bg-[#242422] px-4 py-4 text-left font-normal transition-colors hover:bg-[#2f2f2c] sm:px-6 sm:py-5">
              <Layers size={24} strokeWidth={1.6} aria-hidden className="shrink-0 text-[var(--fm-lime)]" />
              <span className="flex-1 text-[15px] leading-snug sm:text-[17px]">Take two or more services together and <span className="text-[var(--fm-lime)]">save up to {bundleTop}%</span></span>
              <ArrowRight size={20} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-1" />
            </button>
            <Link to="/industries" className="group flex items-center gap-4 bg-[#242422] px-4 py-4 transition-colors hover:bg-[#2f2f2c] sm:px-6 sm:py-5">
              <LayoutGrid size={24} strokeWidth={1.6} aria-hidden className="shrink-0 text-[var(--fm-lime)]" />
              <span className="flex-1 text-[15px] leading-snug sm:text-[17px]">Ready-made apps for your industry{appsFrom > 0 && <>, <span className="text-[var(--fm-lime)]">from {inr(appsFrom)}/month</span></>}</span>
              <ArrowUpRight size={20} aria-hidden className="shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
