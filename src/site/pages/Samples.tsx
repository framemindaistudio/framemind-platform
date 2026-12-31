"use client";

import SEO from "@/site/components/SEO";
import { SamplesGrid } from "@/site/components/SamplesSection";
import { CtaPanel, PageHero } from "@/site/components/ui/page-bits";

/* Every sample website on one page. The cards themselves, and the rules about them, live in SamplesSection. */

export default function Samples() {
  return (
    <div className="bg-[var(--fm-stone)]">
      <SEO
        title="Sample websites you can open and try"
        description="Sample websites by FrameMind AI Studio for apartments, kitchens, jewellery, clinics, cakes and more. Open any of them and try it."
        path="/samples"
        keywords="sample websites India, website design examples, 3D website samples, business website demo, FrameMind samples"
        ogImageAlt="FrameMind AI Studio: sample websites"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Sample websites",
          url: "https://www.framemindaistudio.com/samples",
          publisher: { "@type": "Organization", name: "FrameMind AI Studio" },
        }}
      />
      <PageHero
        kicker="Samples"
        lines={["Open one.", "Try it yourself."]}
        lede="We designed and built these to show what's possible. They aren't client projects, and any brand names you see are made up."
      />
      <SamplesGrid />
      <CtaPanel lines={["Want one for", "your business?"]} lede="Tell us which sample you liked and what you do. You get a straight answer on scope, time and price." />
    </div>
  );
}
