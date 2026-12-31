/**
 * Each public page's title, description and keywords, as the Figma site had them (rendered by Next.js metadata).
 */
export interface PageSeo {
  title: string;
  description: string;
  keywords?: string;
  ogImageAlt?: string;
}

export const PAGE_SEO: Record<string, PageSeo> = {
  "/careers": {
    "title": "Careers — Work at FrameMind AI Studio",
    "description": "Join FrameMind AI Studio: design, development, photo and video, social media and sales roles. Full-time, internship or freelance.",
    "keywords": "design jobs Karnataka, web developer jobs Gadag, design internship India, video editor jobs Karnataka, FrameMind careers",
    "ogImageAlt": "Careers at FrameMind AI Studio"
  },
  "/": {
    "title": "Web design, software and AI studio",
    "description": "FrameMind AI Studio builds websites, software, industry apps and AI that answers enquiries and follows up. Straight answers on scope and price.",
    "keywords": "web design India, website development India, brand identity India, AI studio India, MSME design studio Karnataka, custom software India, design agency Gadag, FrameMind AI Studio",
    "ogImageAlt": "FrameMind AI Studio: web design, software and AI studio"
  },
  "/pricing": {
    "title": "Services and prices: build a quote",
    "description": "Pick the services you need and see the price at once. Download a PDF quote for websites, brand, software, automation, photo, video or social.",
    "keywords": "web design pricing India, website cost India, brand identity price, custom software quote India, digital services pricing, photography videography pricing India, FrameMind services",
    "ogImageAlt": "FrameMind AI Studio: services and prices"
  },
  "/vritta": {
    "title": "Vritta: NAAC records and newsletters",
    "description": "Vritta keeps every department's activity record for schools and colleges, and builds the monthly newsletter from it. NAAC evidence included.",
    "keywords": "institutional newsletter software India, NAAC evidence software, activity record schools colleges India, department newsletter platform, education software India, IQAC software, accreditation evidence India, college newsletter automation",
    "ogImageAlt": "Vritta by FrameMind AI Studio: activity records and newsletters"
  },
  "/industries": {
    "title": "Ready-made apps for your industry",
    "description": "Ready-made apps for distributors, real estate, clinics, labs, restaurants, gyms, salons and PGs. Your name and logo, live in 3 to 4 weeks.",
    "keywords": "distributor management software India, wholesale ordering app, clinic app India, real estate CRM India, restaurant QR menu app, gym management app, salon booking app, PG management app, lab software India, dental clinic software, FrameMind industry apps",
    "ogImageAlt": "FrameMind AI Studio: industry apps"
  },
  "/samples": {
    "title": "Sample websites you can open and try",
    "description": "Sample websites by FrameMind AI Studio for apartments, kitchens, jewellery, clinics, cakes and more. Open any of them and try it.",
    "keywords": "sample websites India, website design examples, 3D website samples, business website demo, FrameMind samples",
    "ogImageAlt": "FrameMind AI Studio: sample websites"
  },
  "/real-estate": {
    "title": "Real estate websites and plot maps",
    "description": "Websites, interactive plot maps with live availability and 3D masterplans for layouts, villas and townships. Priced per sq ft.",
    "keywords": "real estate website India, layout website, interactive plot map, plot availability website, 3D masterplan, plotted development website, FrameMind real estate",
    "ogImageAlt": "FrameMind AI Studio: real estate websites and plot maps"
  },
  "/shop": {
    "title": "FrameMind Store: guides, templates and mockups",
    "description": "Guides, templates, mockups and palettes made by FrameMind AI Studio. Pay by UPI and download at once. Most packs include an offline app.",
    "keywords": "digital products India, packaging mockups, Instagram carousel templates, colour palettes, Claude Code guide, vibe coding guide, camera basics guide, PSD mockups, FrameMind store",
    "ogImageAlt": "FrameMind Store: guides, templates and mockups"
  },
  "/personal-coaching": {
    "title": "1:1 AI coaching for ages 10 to 60",
    "description": "One-to-one AI coaching from FrameMind AI Studio, planned around your work or studies. Ages 10 to 60, online or in person.",
    "keywords": "AI coaching India, learn artificial intelligence India, AI training for beginners, one on one AI tutor India, AI course students India, AI for professionals India, FrameMind coaching",
    "ogImageAlt": "FrameMind AI Studio: 1:1 AI coaching for ages 10 to 60"
  },
  "/testimonials": {
    "title": "What our clients say",
    "description": "Words from the businesses and missions FrameMind AI Studio has built for, each one linked to the work itself.",
    "keywords": "FrameMind reviews, design studio testimonials India, client feedback web design, FrameMind AI Studio reviews, web development reviews India",
    "ogImageAlt": "FrameMind AI Studio: what our clients say"
  },
  "/team": {
    "title": "The FrameMind team",
    "description": "Meet FrameMind AI Studio, a founder-led team. Small by choice, deep by design. You talk to the people who do the work.",
    "keywords": "FrameMind team, design studio team Karnataka, web developers India, UI UX designers India, FrameMind AI Studio founders",
    "ogImageAlt": "FrameMind AI Studio: the team"
  },
  "/connect": {
    "title": "Contact us and start a project",
    "description": "Tell us what you're building. A free 20-minute call, no sales pitch, and a straight answer on scope, time and price.",
    "keywords": "hire web designer India, contact design studio India, start a project web design, free discovery call, web development enquiry India, FrameMind contact",
    "ogImageAlt": "FrameMind AI Studio: contact us and start a project"
  }
};
