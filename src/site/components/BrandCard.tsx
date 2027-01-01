"use client";

import { ArrowUpRight } from "lucide-react";
import { Link } from "@/site/router";
import { tierPrice, type INDUSTRIES, type IndustryRates } from "@/lib/content/industries";
import { brandOf } from "@/lib/content/industry-brands";

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

type Ind = (typeof INDUSTRIES)[number];

/**
 * One industry app, in its own brand colour: the reverse logo, its promise, its price and the live demo. The homepage
 * and /industries share it, so the two always look the same. The paper grain on top comes from the whole site
 * (.fm-grain). `list` is for /industries: the industry's name is the heading and the price says what it is per.
 */
export default function BrandCard({ ind, rates, big, list }: { ind: Ind; rates?: IndustryRates | null; big?: boolean; list?: boolean }) {
  const b = brandOf(ind.id);
  const bg = `linear-gradient(155deg, color-mix(in oklab, ${b.colors.accent} 88%, black) 0%, color-mix(in oklab, ${b.colors.accent} 42%, #111) 100%)`;
  return (
    <div className={`relative flex h-full flex-col overflow-hidden text-white ${big ? "rounded-[32px] p-8 md:p-10" : "rounded-[26px] p-6"}`} style={{ background: bg }}>
      {/* the app's icon, huge and cropped, as a watermark */}
      <img src={b.icon} alt="" aria-hidden="true" className={`pointer-events-none absolute opacity-[0.13] mix-blend-luminosity ${big ? "-bottom-16 -right-16 w-[62%]" : "-bottom-10 -right-10 w-[60%]"}`} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_10%_0%,rgba(255,255,255,0.18),transparent_60%)]" />
      <img src={b.logoReverse.replace(".svg", "-clear.svg")} alt={`FrameMind ${b.name}`} className={`relative w-auto self-start ${big ? "h-14" : "h-10"}`} />
      {list ? (
        <>
          <h2 className="relative mt-auto pt-12 text-[1.75rem] leading-[1.05] tracking-[-0.035em]">{ind.name}</h2>
          <p className="relative mt-2.5 text-[15px] leading-snug text-white/85">{ind.tagline}</p>
        </>
      ) : (
        <>
          <p className={`relative font-mono uppercase tracking-[0.2em] text-white/70 ${big ? "mt-auto pt-16 text-[11px]" : "mt-auto pt-10 text-[10px]"}`}>{ind.name}</p>
          <p className={`relative mt-3 leading-[1.05] tracking-[-0.035em] ${big ? "text-[clamp(1.9rem,3vw,2.8rem)]" : "text-[1.45rem]"}`}>{ind.tagline}</p>
        </>
      )}
      <div className={`relative flex flex-wrap items-center justify-between gap-4 border-t border-white/20 ${big ? "mt-8 pt-6" : "mt-6 pt-4"}`}>
        <p className="text-[15px] text-white/85">
          From <b className="text-[1.25em] font-medium text-white">{inr(tierPrice(rates, ind.id, "starter"))}</b>/month{list && ` ${ind.unit}`}
        </p>
        <div className="flex gap-2">
          {ind.demoUrl && (
            <a href={ind.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#171716] transition-transform hover:-translate-y-0.5">
              Live demo <ArrowUpRight size={14} />
            </a>
          )}
          <Link to={`/industries/${ind.slug}`} className="inline-flex items-center rounded-full border border-white/35 px-4 py-2 text-[13px] transition-colors hover:bg-white/10">
            Plans
          </Link>
        </div>
      </div>
    </div>
  );
}
