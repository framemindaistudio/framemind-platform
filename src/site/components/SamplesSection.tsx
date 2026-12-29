"use client";

import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/site/components/ui/page-bits";
import { ArrowLink, Rise } from "@/site/components/ui/motion-bits";

/**
 * Samples the studio designed and built, shown without saying who they were for: no names, numbers or places of
 * business, in the copy or inside the pictures (public/site/samples/). Each card opens a copy of the sample at a
 * neutral address with those details taken out; never link the originals. These are not delivered client jobs,
 * and the section says so. Delivered work lives in WorkSection. This repository is public, so keep names
 * out of file names and comments too.
 */
type Card = { title: string; kind: string; built: string; url: string; image: string; alt: string; note?: string };

const SAMPLES: Card[] = [
  {
    title: "Custom car studio",
    kind: "Sample website",
    built: "Pick a colour, wheels and leather, and the car changes with you. Turn it around, then book a visit.",
    url: "https://framemind-sample-cars.pages.dev",
    image: "/site/samples/car-studio.webp",
    alt: "Website for a custom car studio: a silver coupe with a column of colour choices",
  },
  {
    title: "Handmade crochet brand",
    kind: "Sample website and brand",
    built: "A 3D bouquet you can recolour, and a studio where shoppers design their own piece and order it on WhatsApp.",
    url: "https://framemind-sample-crochet.pages.dev",
    image: "/site/samples/handmade-crafts.webp",
    alt: "Website for a crochet brand: a 3D bouquet of crochet lilies with yarn colours to pick",
  },
  {
    title: "Neighbourhood clinic",
    kind: "Sample website",
    built: "Treatment rates patients can read before they visit, in Marathi, Hindi and English.",
    url: "https://framemind-clinic-sample.pages.dev",
    image: "/site/samples/clinic.webp",
    alt: "Website for a made-up clinic, drawn as a shopfront with its rates on display",
  },
  {
    title: "Medical store",
    kind: "Sample website",
    built: "The week's stock drawn as a blister strip: tap a tablet to see the medicine and whether it's in.",
    url: "https://framemind-pharmacy-sample.pages.dev",
    image: "/site/samples/medical-store.webp",
    alt: "Website for a made-up medical store, with a medicine carton and a strip of tablets showing stock",
  },
];

/** The founder's own projects, cleared by the founder on 29 Dec 2026 to be shown by name and linked directly. */
const OWN: (Card & { host: string })[] = [
  {
    title: "EEPD",
    kind: "Research prototype",
    built: "A wearable ward monitor with its own dashboard. It flags a patient whose vitals are slipping and says why.",
    url: "https://eepd-website.vercel.app",
    host: "eepd-website.vercel.app",
    image: "/site/projects/eepd.webp",
    alt: "EEPD website: a glass heart with live heart rate and oxygen readings",
    note: "Not clinically validated.",
  },
  {
    title: "Chalukya AI",
    kind: "AI travel app",
    built: "A phone guide to Badami, Pattadakal and Aihole, in Kannada, Hindi and English. It plans the day around crowds, travel and heat.",
    url: "https://chalukya-ai.vercel.app",
    host: "chalukya-ai.vercel.app",
    image: "/site/projects/chalukya-ai.webp",
    alt: "Two phone screens of Chalukya AI: the home screen with a route map, and the trip planner",
    note: "Temple photo © RameshM, CC BY-SA 4.0, AI-enhanced. Map © OpenStreetMap contributors.",
  },
];

function ProjectCard({ card: s, cta }: { card: Card; cta: string }) {
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-[#1b1b19]/10 bg-white transition-transform duration-500 hover:-translate-y-1">
      <div className="aspect-[16/10] overflow-hidden bg-[#e5e2db]">
        <img src={s.image} alt={s.alt} width={1200} height={750} loading="lazy" className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#6f6d66]">{s.kind}</p>
        <h3 className="mt-2 text-[1.5rem] leading-tight tracking-[-0.03em] text-[#1b1b19]">{s.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-[#55534d]">{s.built}</p>
        {s.note && <p className="mt-3 text-[12px] leading-relaxed text-[#6f6d66]">{s.note}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-medium text-[#1b1b19]">
          {cta} <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}

export function OwnProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-24 bg-[var(--fm-stone)] pb-20 md:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          kicker="Our own projects"
          lines={["Ideas we're", "building ourselves."]}
          side={<p className="text-[15px] leading-relaxed text-[#55534d]">No client behind these two. We started them ourselves, and you can open both.</p>}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {OWN.map((s, i) => (
            <Rise key={s.title} delay={i * 0.06} y={18}>
              <ProjectCard card={s} cta={s.host} />
            </Rise>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function SamplesSection() {
  return (
    <section id="samples" className="scroll-mt-24 bg-[var(--fm-stone)] pb-20 md:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          kicker="Samples"
          lines={["More things", "we've made."]}
          side={<p className="text-[15px] leading-relaxed text-[#55534d]">Designed and built by us to show what&apos;s possible. Open any of them. They aren&apos;t client projects, so we&apos;ve left the names out.</p>}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {SAMPLES.map((s, i) => (
            <Rise key={s.title} delay={i * 0.06} y={18}>
              <ProjectCard card={s} cta="Open the sample" />
            </Rise>
          ))}
        </div>
        <div className="mt-10">
          <ArrowLink to="/connect">Ask for something like this</ArrowLink>
        </div>
      </div>
    </section>
  );
}
