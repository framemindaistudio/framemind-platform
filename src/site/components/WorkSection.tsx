"use client";

import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/site/components/ui/page-bits";
import { Rise } from "@/site/components/ui/motion-bits";

/**
 * Delivered client work: live sites the founder has cleared to show (19 Dec 2026). Each card says only what was
 * built and links to the live site; no results or numbers are claimed. Screenshots are of the live home pages
 * (public/site/work/). Add a project only with the client's OK.
 */
const WORK = [
  {
    name: "SmartDeal A2Z",
    kind: "Real estate website",
    built: "A property browsing, search and enquiry website for a real estate business: buy, rent and sell listings, services and contact.",
    url: "https://www.smartdeala2z.com",
    host: "smartdeala2z.com",
    image: "/site/work/smartdeal-a2z.webp",
  },
  {
    name: "Nexora Creative",
    kind: "Logo and website",
    built: "The logo system and website for a branding and social media agency, with its services, work, process and WhatsApp enquiries.",
    url: "https://www.nexoracreative.space",
    host: "nexoracreative.space",
    image: "/site/work/nexora-creative.webp",
  },
  {
    name: "JagKalyan Holistic Mission",
    kind: "Mission website",
    built: "The website of JagKalyan Holistic Mission: its mission, the founder's journey, the family of trusts and institutions, and the academy.",
    url: "https://jagkalyan.com",
    host: "jagkalyan.com",
    image: "/site/work/jagkalyan.webp",
  },
];

export default function WorkSection() {
  return (
    <section id="work" className="scroll-mt-24 bg-[var(--fm-stone)] py-20 md:py-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          kicker="Delivered work"
          lines={["Live sites", "we built."]}
          side={<p className="text-[15px] leading-relaxed text-[#55534d]">Open any of them. They&apos;re real businesses, running on what we made.</p>}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {WORK.map((w, i) => (
            <Rise key={w.name} delay={i * 0.06} y={18}>
              <a href={w.url} target="_blank" rel="noopener noreferrer" className="group block h-full overflow-hidden rounded-[26px] border border-[#1b1b19]/10 bg-white transition-transform duration-500 hover:-translate-y-1">
                <div className="aspect-[16/10] overflow-hidden border-b border-[#1b1b19]/10 bg-[#171716]">
                  <img src={w.image} alt={`${w.name} website home page`} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="p-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6f6d66]">{w.kind}</p>
                  <h3 className="mt-2 text-[1.5rem] leading-tight tracking-[-0.03em] text-[#1b1b19]">{w.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#55534d]">{w.built}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1b1b19]">
                    {w.host} <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </a>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
