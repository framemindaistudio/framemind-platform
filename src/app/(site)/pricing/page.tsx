import Pricing from "@/site/pages/Pricing";
import { publicGstOn, publicRateCard } from "@/site/rates";
import { INDUSTRIES, tierPrice } from "@/lib/content/industries";
import { pageMetadata } from "@/site/seo";

export const metadata = pageMetadata("/pricing");

/** A cached page with HQ's prices; saving the rate card in HQ refreshes it (see src/site/rates.ts). */
export const dynamic = "force-static";
export const revalidate = 86400;

export default async function Page() {
  const [card, gstOn] = await Promise.all([publicRateCard(), publicGstOn()]);
  // where the ready-made industry apps start, for the strip under the sheet
  const appsFrom = Math.min(...INDUSTRIES.map((i) => tierPrice(card?.industries, i.id, "starter")).filter((n) => n > 0));
  return <Pricing gstOn={gstOn} appsFrom={Number.isFinite(appsFrom) ? appsFrom : 0} rates={card && { services: card.services, socialContracts: card.socialContracts, bundleSteps: card.bundleSteps, packaging: card.packaging }} />;
}
