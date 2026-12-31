"use client";

import { ArrowUpRight, Lock } from "lucide-react";
import { SectionHead } from "@/site/components/ui/page-bits";
import { Rise } from "@/site/components/ui/motion-bits";

/**
 * Delivered client work: live sites the founder has cleared to show (19 Dec 2026). Each card says only what was
 * built and links to the live site; no results or numbers are claimed. Screenshots are of the live home pages
 * (public/site/work/). Add a project only with the client's OK. Private tools (MVR, Sandesh; added 31 Dec 2026)
 * have no url on purpose: they open on a sign-in page meant only for the client's own users.
 */
type Work = { name: string; kind: string; built: string; image: string; alt: string; url?: string; host?: string };

const WORK: Work[] = [
  {
    name: "SmartDeal A2Z",
    kind: "Real estate website",
    built: "A property browsing, search and enquiry website for a real estate business: buy, rent and sell listings, services and contact.",
    url: "https://www.smartdeala2z.com",
    host: "smartdeala2z.com",
    image: "/site/work/smartdeal-a2z.webp",
    alt: "SmartDeal A2Z website home page",
  },
  {
    name: "Nexora Creative",
    kind: "Logo and website",
    built: "The logo system and website for a branding and social media agency, with its services, work, process and WhatsApp enquiries.",
    url: "https://www.nexoracreative.space",
    host: "nexoracreative.space",
    image: "/site/work/nexora-creative.webp",
    alt: "Nexora Creative website home page",
  },
  {
    name: "JagKalyan Holistic Mission",
    kind: "Mission website",
    built: "The website of JagKalyan Holistic Mission: its mission, the founder's journey, the family of trusts and institutions, and the academy.",
    url: "https://jagkalyan.com",
    host: "jagkalyan.com",
    image: "/site/work/jagkalyan.webp",
    alt: "JagKalyan Holistic Mission website home page",
  },
  {
    name: "MVR Marketing",
    kind: "Order portal",
    built: "An order portal for a consumer goods distributor in Gadag: shops pick products and send orders from their phone, and staff handle them in one place.",
    image: "/site/work/mvr-marketing.webp",
    alt: "MVR Marketing order portal sign-in page",
  },
  {
    name: "BEC Sandesh",
    kind: "College newsletter portal",
    built: "A portal for Sandesh, the monthly newsletter of Basaveshwar Engineering College, Bagalkote: departments send their news and photos, and the editor reviews them and lays out the issue.",
    image: "/site/work/bec-sandesh.webp",
    alt: "Sandesh newsletter masthead",
  },
];

const CARD = "group block h-full overflow-hidden rounded-[26px] border border-[#1b1b19]/10 bg-white";

function CardBody({ w }: { w: Work }) {
  return (
    <>
      <div className="aspect-[16/10] overflow-hidden border-b border-[#1b1b19]/10 bg-white">
        <img src={w.image} alt={w.alt} loading="lazy" className={`h-full w-full object-cover object-top ${w.url ? "transition-transform duration-700 group-hover:scale-[1.03]" : ""}`} />
      </div>
      <div className="p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6f6d66]">{w.kind}</p>
        <h3 className="mt-2 text-[1.5rem] leading-tight tracking-[-0.03em] text-[#1b1b19]">{w.name}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-[#55534d]">{w.built}</p>
        {w.url ? (
          <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#1b1b19]">
            {w.host} <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        ) : (
          <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] text-[#6f6d66]">
            <Lock size={14} aria-hidden="true" /> Private, sign-in only
          </span>
        )}
      </div>
    </>
  );
}

export default function WorkSection() {
  return (
    <section id="work" className="scroll-mt-24 bg-[var(--fm-stone)] pb-28 pt-20 md:pb-40 md:pt-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          kicker="Delivered work"
          lines={["Live work", "we built."]}
          side={<p className="text-[15px] leading-relaxed text-[#55534d]">Open any of the websites. The two portals are private, so only their own users can sign in.</p>}
        />
        {/* Three websites on the first row, the two private portals wider on the second. */}
        <div className="mt-12 grid gap-5 md:grid-cols-6">
          {WORK.map((w, i) => (
            <Rise key={w.name} delay={(i % 3) * 0.06} y={18} className={w.url ? "md:col-span-2" : "md:col-span-3"}>
              {w.url ? (
                <a href={w.url} target="_blank" rel="noopener noreferrer" className={`${CARD} transition-transform duration-500 hover:-translate-y-1`}>
                  <CardBody w={w} />
                </a>
              ) : (
                <div className={CARD}>
                  <CardBody w={w} />
                </div>
              )}
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}
