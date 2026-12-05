import { notFound } from "next/navigation";
import IndustryApp, { type StudioExtra } from "@/site/pages/IndustryApp";
import { INDUSTRIES, industryBySlug } from "@/lib/content/industries";
import { startingPrice } from "@/lib/decks/shared";
import { SERVICES } from "@/lib/content/catalog";
import { publicRateCard } from "@/site/rates";
import { pageMetadata } from "@/site/seo";

type Props = { params: Promise<{ slug: string }> };

/** One page per industry app, built ahead of time; prices from HQ's rate card (refreshed when it is saved). */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

/** "PG & Hostels" → "PG & hostels": lower case, except words that are abbreviations. */
const sentenceCase = (s: string) => s.split(" ").map((w) => (/[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase())).join(" ");
/** "The distributors of…" → "the distributors of…", but "PGs, hostels…" stays as it is. */
const lowerFirst = (s: string) => (/^\S*[A-Z]\S*[A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

export async function generateMetadata({ params }: Props) {
  const ind = industryBySlug((await params).slug);
  if (!ind) return {};
  return pageMetadata(`/industries/${ind.slug}`, {
    title: `${ind.product}: ${sentenceCase(ind.name)} app`,
    description: `${ind.product} for ${lowerFirst(ind.who)}. Your name and logo on it, live in 3 to 4 weeks.`,
    keywords: `${ind.name.toLowerCase()} software India, ${ind.name.toLowerCase()} app, ${ind.product.toLowerCase()}, FrameMind ${ind.name.toLowerCase()}`,
    ogImageAlt: `FrameMind AI Studio: ${ind.product}`,
    // an industry with a live FrameMind OS app shows that app's branded preview picture when the page is shared
    ogImage: ind.demoUrl?.startsWith("/apps/") ? `${ind.demoUrl.replace(/\/?$/, "/")}share.png` : undefined,
  });
}

/** The studio services an industry client most often adds. */
const STUDIO_IDS = ["websites", "brand", "photography", "videography", "social"];

export default async function Page({ params }: Props) {
  const ind = industryBySlug((await params).slug);
  if (!ind) notFound();
  const card = await publicRateCard();
  const services = card?.services ?? SERVICES;
  const studio: StudioExtra[] = STUDIO_IDS.map((id) => services.find((s) => s.id === id))
    .filter((s): s is NonNullable<typeof s> => !!s)
    .map((s) => ({ id: s.id, label: s.name, from: startingPrice(s.id, card ? ({ services } as never) : null) }));
  return <IndustryApp industry={ind} rates={card?.industries} studio={studio} />;
}
