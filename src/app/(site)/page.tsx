import Home from "@/site/pages/Home";
import { publicRateCard } from "@/site/rates";
import { pageMetadata } from "@/site/seo";

export const metadata = pageMetadata("/");

/**
 * A cached page. It shows the industry apps' starting prices, so saving the rate card in HQ refreshes it too
 * (the cache is tagged: src/site/rates.ts).
 */
export const dynamic = "force-static";
export const revalidate = 86400;

export default async function Page() {
  const card = await publicRateCard().catch(() => null);
  return <Home rates={card?.industries} />;
}
