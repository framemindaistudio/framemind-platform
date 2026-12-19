import Home from "@/site/pages/Home";
import { publicRateCard } from "@/site/rates";
import { pageMetadata } from "@/site/seo";
import { publicShop } from "@/site/shop";
import { publicTeam } from "@/site/team";
import { startingPrice } from "@/lib/decks/shared";
import type { RateCard } from "@/lib/pricebook/types";

export const metadata = pageMetadata("/");

/**
 * A cached page. It shows four store products and the industry apps' starting prices, so saving the store catalogue
 * or the rate card in HQ refreshes it too (both caches are tagged: src/site/shop.ts, src/site/rates.ts).
 */
export const dynamic = "force-static";
export const revalidate = 86400;

export default async function Page() {
  const [shop, card, team] = await Promise.all([publicShop().catch(() => null), publicRateCard().catch(() => null), publicTeam().catch(() => [])]);
  const products = shop?.products ?? [];
  // ones that can be bought today first, featured ones first among those; four at most
  const picked = [...products]
    .filter((p) => p.status !== "hidden")
    .sort((a, b) => Number(b.buyable) - Number(a.buyable) || Number(!!b.featured) - Number(!!a.featured))
    .slice(0, 4);
  // the homepage's "From ₹…" prices, computed from the same rate card the pricing page uses
  const starts = Object.fromEntries(["websites", "brand", "automations"].map((id) => [id, startingPrice(id, card ? ({ services: card.services } as RateCard) : null)]));
  return <Home products={picked} rates={card?.industries} team={team} starts={starts} />;
}
