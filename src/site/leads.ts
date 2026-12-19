import { turnstileToken } from "@/site/turnstile";

/**
 * Website forms → HQ Enquiries. Posts to /api/public/submit (same deployment), which files the lead in the private
 * data repository as a "Website form" enquiry, ready to convert into a client in the CRM.
 */
export interface LeadInput {
  kind: "project" | "coaching" | "vritta" | "contact" | "careers" | "partner";
  name: string;
  email?: string;
  phone?: string;
  organisation?: string;
  city?: string;
  services?: string[];
  budget?: string;
  timeline?: string;
  message?: string;
  /** the pricing page: what was chosen per service (HQ opens a quote with the same choices), its total and quote number */
  /** per service: the pricing page's selections; for "realestate", the plan, area and add-ons of /real-estate */
  config?: Record<string, { selections: Record<string, string[]>; months?: number } | { plan: string; sqft: number; addOns: string[] } | { industry: string; tier: string; billing: string; branches: number; addOns: string[] }>;
  estimate?: number;
  quoteNo?: string;
  /** the careers form's answers (kind "careers"), checked by the server against src/lib/content/careers.ts */
  application?: Record<string, unknown>;
  /** the hidden honeypot field: people never fill it */
  website?: string;
}

export async function submitLead(lead: LeadInput): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    // the hidden field is filled only by bots: skip the human check for them
    const turnstile = lead.website ? "" : await turnstileToken();
    const res = await fetch("/api/public/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, turnstile, page: typeof window === "undefined" ? "" : window.location.pathname }),
    });
    const j = (await res.json().catch(() => ({}))) as { error?: string };
    return res.ok ? { ok: true } : { ok: false, error: j.error || "Something went wrong. Please try again, or write to framemindaistudio@gmail.com." };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again, or write to framemindaistudio@gmail.com." };
  }
}

/** The service names the website's forms use → HQ's service ids. */
export const SERVICE_IDS: Record<string, string> = {
  Website: "websites",
  "Brand Guidelines": "brand",
  "Packaging Design": "packaging",
  "Custom software": "software",
  "Software Solution": "software",
  Automations: "automations",
  "1:1 Personal AI & ML Coaching": "coaching",
  "Industry app": "industry",
  Photography: "photography",
  Videography: "videography",
  "Social media": "social",
  "Vritta (school & college records)": "vritta",
  "Store / digital products": "other",
  Other: "other",
  "AI Books": "other",
};
