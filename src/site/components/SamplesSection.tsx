"use client";

import { ArrowUpRight } from "lucide-react";
import { SectionHead } from "@/site/components/ui/page-bits";
import { PillLink, Rise } from "@/site/components/ui/motion-bits";

/**
 * Samples the studio designed and built, shown without saying who they were for: no names, numbers or places of
 * business, in the copy or inside the pictures (public/site/samples/). Each card opens a copy of the sample at a
 * neutral address with those details taken out; never link the originals. These are not delivered client jobs,
 * and the section says so. Delivered work lives in WorkSection. This repository is public, so keep names
 * out of file names and comments too. Samples made for invented brands (the pages with "made-up" in their alt text)
 * have no one to protect, so they are linked as they are.
 */
type Card = { title: string; kind: string; built: string; url: string; image: string; alt: string; note?: string };

const SAMPLES: Card[] = [
  {
    title: "Machines and factories",
    kind: "Sample website",
    built: "Watch a pouch packing machine come apart, then enter your product and daily packs to find the right model.",
    url: "https://framemind-machines-sample.framemindaistudio.workers.dev",
    image: "/site/samples/machines.webp",
    alt: "Website for a made-up machine maker: a white pouch packing machine with orange film on blue",
  },
  {
    title: "School and preschool",
    kind: "Sample website",
    built: "Follow one school day on a 3D campus, then enter a date of birth to find the class, papers and fees.",
    url: "https://framemind-school-sample.framemindaistudio.workers.dev",
    image: "/site/samples/school.webp",
    alt: "Website for a made-up school: a red-roofed campus with yellow buses and a sports ground, seen from above",
  },
  {
    title: "Apartments",
    kind: "Sample website",
    built: "Slide out any floor of a 3D tower, walk through every room, and compare homes with an example EMI.",
    url: "https://framemind-apartment-sample.framemindaistudio.workers.dev",
    image: "/site/samples/apartments.webp",
    alt: "Website for a made-up apartment project: a cream and red ten-floor tower beside a road",
  },
  {
    title: "Plotted layout",
    kind: "Sample website",
    built: "A paper drawing rises into real land. Stand on any plot, move the sun, and see a house on it.",
    url: "https://framemind-layout-sample.framemindaistudio.workers.dev",
    image: "/site/samples/plots.webp",
    alt: "Website for a made-up plotted layout: plots, tree-lined roads and a park seen from above",
  },
  {
    title: "House construction",
    kind: "Sample website",
    built: "Watch a house go up in 12 stages, then plan your own with floor plans, example cost and payments.",
    url: "https://framemind-house-sample.framemindaistudio.workers.dev",
    image: "/site/samples/house-building.webp",
    alt: "Website for a made-up house builder: one house shown half built and half finished",
  },
  {
    title: "Shops and offices",
    kind: "Sample website",
    built: "Enter your team size or shop type to see which units fit, with the furniture laid out in 3D.",
    url: "https://framemind-offices-sample.framemindaistudio.workers.dev",
    image: "/site/samples/shops-offices.webp",
    alt: "Website for a made-up commercial building: a glass building with lit shops at dusk",
  },
  {
    title: "Hill stay",
    kind: "Sample website",
    built: "Fly over a hill stay, look around its rooms in 360 degrees, and plan the days with an example cost.",
    url: "https://framemind-resort-sample.pages.dev",
    image: "/site/samples/hill-stay.webp",
    alt: "Website for a made-up hill stay: a small model hill with cottages seen from above",
  },
  {
    title: "Custom cakes",
    kind: "Sample website",
    built: "Choose tiers, flavours, toppings and a message, and see the cake in 3D with its weight and example price.",
    url: "https://framemind-cakes-sample.pages.dev",
    image: "/site/samples/custom-cakes.webp",
    alt: "Website for a made-up cake studio: a strawberry cake with chocolate drip and a slice cut out",
  },
  {
    title: "Home lifts",
    kind: "Sample website",
    built: "Ride a glass lift through a cut-open house, then check which lift is likely to fit your own space.",
    url: "https://framemind-lifts-sample.pages.dev",
    image: "/site/samples/home-lifts.webp",
    alt: "Website for a made-up lift company: a five-level home cut open to show the lift and rooms",
  },
  {
    title: "Terrace garden",
    kind: "Sample website",
    built: "Enter your balcony size and sunlight to get plants that suit it, a watering guide and an example cost.",
    url: "https://framemind-garden-sample.pages.dev",
    image: "/site/samples/terrace-garden.webp",
    alt: "Website for a made-up garden company: a lilac balcony full of flowering pots",
  },
  {
    title: "Modular kitchen",
    kind: "Sample website",
    built: "Enter your wall sizes, pick a layout and finish, and see the kitchen in 3D with an example estimate.",
    url: "https://framemind-kitchen-sample.pages.dev",
    image: "/site/samples/modular-kitchen.webp",
    alt: "Website for a made-up kitchen brand: a green modular kitchen in 3D",
  },
  {
    title: "Jewellery",
    kind: "Sample website",
    built: "Design a ring in 3D. Metal, stone, making and GST are priced line by line, and there is a ring size helper.",
    url: "https://framemind-jewellery-sample.pages.dev",
    image: "/site/samples/jewellery.webp",
    alt: "Website for a made-up jewellery brand: a gold ring with a large stone on pink paper",
  },
  {
    title: "Sarees",
    kind: "Sample website",
    built: "Scroll in until you can see the threads being woven, then choose the body, border and pallu of your own saree.",
    url: "https://framemind-saree-sample.pages.dev",
    image: "/site/samples/sarees.webp",
    alt: "Website for a made-up saree brand: blue cloth with a red and gold woven border",
  },
  {
    title: "Rooftop solar",
    kind: "Sample website",
    built: "Move the sun across a 3D house, then turn an electricity bill into system size, savings and payback time.",
    url: "https://framemind-solar-sample.pages.dev",
    image: "/site/samples/rooftop-solar.webp",
    alt: "Website for a made-up solar company: a yellow house with rooftop panels and the path of the sun",
  },
  {
    title: "Gates and railings",
    kind: "Sample website",
    built: "Type the size of the opening and pick a pattern. The gate is drawn in 3D with its approximate steel weight.",
    url: "https://framemind-gates-sample.pages.dev",
    image: "/site/samples/gates-railings.webp",
    alt: "Website for a made-up gate maker: a sunrise-pattern gate beside its size and pattern choices",
  },
  {
    title: "Furniture",
    kind: "Sample website",
    built: "Take a sofa apart to see what is inside, change its cloth and wood, and check it fits the room and the door.",
    url: "https://framemind-furniture-sample.pages.dev",
    image: "/site/samples/furniture.webp",
    alt: "Website for a made-up furniture brand: a mustard two-seat sofa with colour choices",
  },
  {
    title: "Granite and tiles",
    kind: "Sample website",
    built: "Follow a stone block from the quarry to the floor, try it in five rooms, and work out how much to buy.",
    url: "https://framemind-granite-sample.pages.dev",
    image: "/site/samples/granite-tiles.webp",
    alt: "Website for a made-up stone showroom: a rough green stone block with other stones to pick",
  },
  {
    title: "Packaging and printing",
    kind: "Sample website",
    built: "Watch a flat sheet fold into a box, put your own logo on it, and download the cutting layout.",
    url: "https://framemind-packaging-sample.pages.dev",
    image: "/site/samples/packaging.webp",
    alt: "Website for a made-up box maker: a flat printed sheet ready to fold into a carton",
  },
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
    <section id="projects" className="fm-dark relative -mt-10 rounded-t-[36px] md:-mt-14 md:rounded-t-[56px] scroll-mt-10 pb-28 pt-20 md:pb-40 md:pt-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          dark
          kicker="Our own projects"
          lines={["Ideas we're", "building ourselves."]}
          side={<p className="text-[15px] leading-relaxed text-[#aaa8a0]">No client behind these two. We started them ourselves, and you can open both.</p>}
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

/*
 * Homepage backgrounds alternate so no two neighbours match (see Home.tsx): own projects on graphite, samples on a
 * pale lime that no other section uses.
 */

/** The four the homepage shows; the rest are one click away on /samples. */
const ON_HOME = ["Apartments", "Modular kitchen", "Jewellery", "Custom cakes"];

export default function SamplesSection() {
  const picked = SAMPLES.filter((s) => ON_HOME.includes(s.title));
  return (
    <section id="samples" className="relative -mt-10 rounded-t-[36px] md:-mt-14 md:rounded-t-[56px] scroll-mt-10 bg-[#dbe6b0] pb-28 pt-20 md:pb-40 md:pt-28">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          className="[&_p>span]:bg-[#1b1b19]"
          kicker="Samples"
          lines={["More things", "we've made."]}
          side={<p className="text-[15px] leading-relaxed text-[#46483a]">Designed and built by us to show what&apos;s possible. They aren&apos;t client projects, and any brand names you see are made up.</p>}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {picked.map((s, i) => (
            <Rise key={s.title} delay={i * 0.06} y={18} className="h-full">
              <ProjectCard card={s} cta="Open the sample" />
            </Rise>
          ))}
        </div>
        <div className="mt-10">
          <PillLink to="/samples" tone="ink">
            See all {SAMPLES.length} samples
          </PillLink>
        </div>
      </div>
    </section>
  );
}

/** Every sample, for the /samples page. */
export function SamplesGrid() {
  return (
    <section className="bg-[var(--fm-stone)] py-16 md:py-24" aria-label="All samples">
      <div className="mx-auto grid max-w-[1320px] gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {SAMPLES.map((s, i) => (
          <Rise key={s.title} delay={(i % 3) * 0.06} y={18} className="h-full">
            <ProjectCard card={s} cta="Open the sample" />
          </Rise>
        ))}
      </div>
    </section>
  );
}
