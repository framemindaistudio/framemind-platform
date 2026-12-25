import type { IndustryId, Industry } from "@/lib/content/industries";
import { brandOf } from "@/lib/content/industry-brands";

/**
 * How each app looks in print, taken from the app itself (D:\FrameMind-Apps-v2, apps/<id>/src/design/design.css, the
 * design live since 25 Dec 2026): its cover colour, its heading typeface and its real screens. The screens are the
 * pictures published with the app (/apps/<id>/screens/), so they follow the app whenever it is published again.
 */
export interface AppLook {
  /** cover colour, the text on it, and quieter text on it */
  bg: string;
  ink: string;
  soft: string;
  /** one highlight on the cover (rules, the tick on a card) */
  mark: string;
  /** headings and prices on white paper */
  deep: string;
  /** card fill on white paper, and its line */
  tint: string;
  line: string;
  /** the most chosen plan: a filled card and its text */
  fill: string;
  onFill: string;
  font: keyof typeof FONTS;
  weight: number;
  /** heading size against the others (narrow faces print larger) */
  scale: number;
  tracking: string;
  leading: number;
  /** a pattern around the cover, when the app has one */
  cloth?: boolean;
  /** three real screens, the middle one largest: file in /apps/<id>/screens/ and who uses it */
  shots: [Shot, Shot, Shot];
}
type Shot = [file: string, who: string];

const FONTS = {
  baloo: "Baloo 2",
  anek: "Anek Latin",
  rozha: "Rozha One",
  teko: "Teko",
  khand: "Khand",
  andika: "Andika",
  tiro: "Tiro Kannada",
  atkinson: "Atkinson Hyperlegible Next",
  figtree: "Figtree",
  plex: "IBM Plex Sans",
  bodoni: "Bodoni Moda",
};

const LOOKS: Record<IndustryId, AppLook> = {
  retail: { bg: "#4d7c0f", ink: "#ffffff", soft: "#edf3e2", mark: "#ffd23f", deep: "#2f4d09", tint: "#edf3e2", line: "#c5d4ac", fill: "#4d7c0f", onFill: "#ffffff", font: "baloo", weight: 800, scale: 1, tracking: "-0.01em", leading: 1.02, shots: [["packer", "Packing staff"], ["customer-shop", "Customer at home"], ["owner-orders", "Shop owner"]] },
  distribution: { bg: "#5b4bff", ink: "#ffffff", soft: "#ebe8ff", mark: "#ffffff", deep: "#1b1548", tint: "#f1efff", line: "#cbc5ee", fill: "#5b4bff", onFill: "#ffffff", font: "anek", weight: 800, scale: 0.98, tracking: "-0.02em", leading: 1, shots: [["shop-list", "Shop, writing the order"], ["shop-cart", "Shop, one cart"], ["distributor-orders", "Distributor"]] },
  restaurant: { bg: "#ffffff", ink: "#c93a22", soft: "#2a0e08", mark: "#c93a22", deep: "#a32a15", tint: "#fbeeea", line: "#d9c3bc", fill: "#c93a22", onFill: "#ffffff", font: "rozha", weight: 400, scale: 1.02, tracking: "0", leading: 1.04, cloth: true, shots: [["kitchen", "Kitchen"], ["guest-menu", "Guest at the table"], ["captain-map", "Captain"]] },
  gym: { bg: "#1a1410", ink: "#fff3e8", soft: "#cdbfb3", mark: "#f26a00", deep: "#1a1410", tint: "#f6efe8", line: "#dccfc2", fill: "#1a1410", onFill: "#ff9a47", font: "teko", weight: 600, scale: 1.4, tracking: "0", leading: 0.86, shots: [["desk-checkin", "Front desk"], ["member-workout", "Member"], ["owner-reports", "Owner"]] },
  pg: { bg: "#f2be22", ink: "#3a2208", soft: "#5f3e10", mark: "#3a2208", deep: "#3a2208", tint: "#fff4d2", line: "#dcbd78", fill: "#f2be22", onFill: "#3a2208", font: "khand", weight: 700, scale: 1.22, tracking: "0", leading: 0.94, shots: [["resident-home", "Resident"], ["owner-overview", "Owner"], ["warden-rent", "Warden"]] },
  coaching: { bg: "#2563eb", ink: "#ffffff", soft: "#e9f0fd", mark: "#ffe36b", deep: "#17337f", tint: "#e9f0fd", line: "#bdd0f3", fill: "#2563eb", onFill: "#ffffff", font: "andika", weight: 700, scale: 0.88, tracking: "0", leading: 1.14, shots: [["teacher-today", "Teacher"], ["student-result", "Student"], ["parent-report", "Parent"]] },
  realestate: { bg: "#12402d", ink: "#ffffff", soft: "#dce9e1", mark: "#5fc79a", deep: "#12402d", tint: "#eef4f0", line: "#c5dacd", fill: "#12402d", onFill: "#ffffff", font: "tiro", weight: 400, scale: 1.12, tracking: "-0.01em", leading: 1.04, shots: [["search-map", "Anyone looking for a home"], ["buyer-deal", "Buyer"], ["admin-inventory", "Office owner"]] },
  clinic: { bg: "#0271ac", ink: "#ffffff", soft: "#e3f1f9", mark: "#ffffff", deep: "#014f7a", tint: "#e3f1f9", line: "#b9d3e1", fill: "#0271ac", onFill: "#ffffff", font: "atkinson", weight: 800, scale: 0.95, tracking: "-0.02em", leading: 1.02, shots: [["doctor-queue", "Doctor"], ["patient-queue", "Patient"], ["owner-day", "Clinic owner"]] },
  dental: { bg: "#d8efeb", ink: "#0b6f64", soft: "#12403b", mark: "#0b6f64", deep: "#0b6f64", tint: "#e4f4f1", line: "#b5dad4", fill: "#0b6f64", onFill: "#ffffff", font: "figtree", weight: 700, scale: 0.95, tracking: "-0.03em", leading: 1.04, shots: [["patient-home", "Patient"], ["dentist-chart", "Dentist"], ["owner", "Clinic owner"]] },
  lab: { bg: "#e9eef2", ink: "#1d2733", soft: "#3b4957", mark: "#a81492", deep: "#1d2733", tint: "#eef2f5", line: "#c3cdd6", fill: "#a81492", onFill: "#ffffff", font: "plex", weight: 600, scale: 0.95, tracking: "-0.03em", leading: 1.04, shots: [["tech-worklist", "Lab technician"], ["patient-home", "Patient"], ["pathologist-review", "Pathologist"]] },
  salon: { bg: "#f3bcc8", ink: "#4b0a20", soft: "#5d2036", mark: "#c99a4b", deep: "#4b0a20", tint: "#fce9ed", line: "#e6b3bf", fill: "#4b0a20", onFill: "#ffffff", font: "bodoni", weight: 500, scale: 1.1, tracking: "-0.03em", leading: 0.98, shots: [["stylist-client", "Stylist"], ["client-home", "Client"], ["reception-today", "Reception"]] },
};

export const lookOf = (id: IndustryId): AppLook => LOOKS[id];

/** CSS variables for one industry's pages, plus .print-head for its heading typeface. */
export function lookVars(l: AppLook): React.CSSProperties {
  return {
    "--l-bg": l.bg,
    "--l-ink": l.ink,
    "--l-soft": l.soft,
    "--l-mark": l.mark,
    "--l-deep": l.deep,
    "--l-tint": l.tint,
    "--l-line": l.line,
    "--l-fill": l.fill,
    "--l-on-fill": l.onFill,
    "--l-font": `"Print ${l.font}", "Print figtree", sans-serif`,
    "--l-weight": l.weight,
    "--l-scale": l.scale,
    "--l-tracking": l.tracking,
    "--l-leading": l.leading,
  } as React.CSSProperties;
}

const LATIN = "U+0000-00FF, U+0131, U+2000-206F, U+2122, U+2212";
const EXT = "U+0100-02FF, U+1E00-1EFF, U+20A0-20C0"; // ₹ lives here
/** The apps' own heading typefaces (public/brand/os/fonts, copied from the apps). Put once on a print page. */
export function LookFonts() {
  const css = Object.keys(FONTS)
    .flatMap((k) => [["latin", LATIN], ["ext", EXT]].map(([part, range]) => `@font-face{font-family:"Print ${k}";src:url("/brand/os/fonts/${k}-${part}.woff2") format("woff2");font-weight:100 900;unicode-range:${range}}`))
    .join("");
  return <style>{`${css}.print-head{font-family:var(--l-font);font-weight:var(--l-weight);letter-spacing:var(--l-tracking);line-height:var(--l-leading);text-wrap:balance}`}</style>;
}

/** The cover colour of the app behind a page or box; TableOS gets its checked table cloth around white paper. */
export function LookBackdrop({ look, frameMm = 7 }: { look: AppLook; frameMm?: number }) {
  if (!look.cloth) return <span aria-hidden className="absolute inset-0 bg-[var(--l-bg)]" />;
  const s = `${frameMm}mm ${frameMm}mm`;
  return (
    <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(90deg,rgba(201,58,34,.62) 50%,transparent 50%) 0 0/${s},linear-gradient(rgba(201,58,34,.62) 50%,transparent 50%) 0 0/${s},#fff` }}>
      <span className="absolute bg-white" style={{ inset: `${frameMm}mm` }} />
    </span>
  );
}

/** App icon on a white tile, with the app's name in its own typeface. */
export function LookName({ ind, mm = 13 }: { ind: Industry; mm?: number }) {
  const b = brandOf(ind.id);
  return (
    <span className="inline-flex items-center" style={{ gap: `${mm * 0.28}mm` }}>
      <span className="grid shrink-0 place-items-center bg-white" style={{ width: `${mm}mm`, height: `${mm}mm`, borderRadius: `${mm * 0.2}mm` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.icon} alt="" style={{ width: `${mm * 0.74}mm`, height: `${mm * 0.74}mm` }} />
      </span>
      <span className="leading-none">
        <span className="print-head block" style={{ fontSize: `calc(${mm * 0.56}mm * var(--l-scale))` }}>{b.name}</span>
        <span className="mt-[0.8mm] block font-medium opacity-80" style={{ fontSize: `${mm * 0.2}mm` }}>by FrameMind AI Studio</span>
      </span>
    </span>
  );
}

/**
 * A real screen of the app in a phone. The demo's role row at the top of the picture is left out, because a client's
 * own app does not have it. `crop` (height ÷ width) shows only the top part.
 */
export function PhoneShot({ app, file, widthMm, crop }: { app: string; file: string; widthMm: number; crop?: number }) {
  const SHOT = { w: 390, h: 844, roles: 48 };
  const ratio = crop ?? (SHOT.h - SHOT.roles) / SHOT.w;
  const r = widthMm * 0.085;
  return (
    <span className="block shrink-0 bg-[#111]" style={{ boxShadow: "0 3mm 8mm -3mm rgba(0,0,0,.45), 0 0 0 .3mm rgba(255,255,255,.28)", padding: `${widthMm * 0.022}mm`, width: `${widthMm}mm`, borderRadius: crop ? `${r}mm ${r}mm 0 0` : `${r}mm`, paddingBottom: crop ? 0 : undefined }}>
      <span className="relative block overflow-hidden bg-white" style={{ aspectRatio: `1 / ${ratio}`, borderRadius: crop ? `${r * 0.8}mm ${r * 0.8}mm 0 0` : `${r * 0.8}mm` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/apps/${app}/screens/${file}.jpg`} alt="" className="absolute left-0 w-full max-w-none" style={{ top: 0, transform: `translateY(-${(SHOT.roles / SHOT.h) * 100}%)` }} />
      </span>
    </span>
  );
}

/** A QR code (SVG text) on its own white tile, so it scans on any cover colour. */
export function QrTile({ svg, mm }: { svg: string; mm: number }) {
  return <span className="block shrink-0 bg-white" style={{ width: `${mm}mm`, height: `${mm}mm`, padding: `${mm * 0.07}mm`, borderRadius: `${mm * 0.05}mm` }}><span className="block size-full [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: svg }} /></span>;
}
