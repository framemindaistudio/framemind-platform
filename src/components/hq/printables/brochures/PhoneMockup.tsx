/**
 * The one phone used on every printable: an iPhone 18 Pro (the standard 6.3-inch size), drawn by us at true proportions
 * with no Apple logo or picture. Everything is in millimetres of the real phone and scaled together, so nothing can
 * drift out of proportion.
 *
 * Body and screen are Apple's published figures (150.0 x 71.9 mm; 1206 x 2622 px at 460 ppi). Apple does not publish the
 * Dynamic Island, corners or buttons in millimetres; those are measured from the scale drawing on Apple's specifications
 * page and checked against its front photo (Dec 2026), good to about 0.2 mm.
 */
export const PHONE = {
  w: 71.9,
  h: 150,
  corner: 12.4,
  /** aluminium edge seen from the front; the rest of the border is black glass */
  edge: 1.15,
  screen: { w: 66.59, h: 144.78 },
  island: { w: 16.2, h: 6.1, top: 2.25 },
  camera: { size: 1.9, fromCentre: 4.8 },
  button: { out: 0.45, left: [[30.9, 6.8], [42.9, 11.1], [57.1, 11.1]], right: [[46.7, 17.5]] },
} as const;

/** iPhone screens are 402 points wide. App pictures are 390 x 844 with the demo's own role row (48) at the top. */
const POINT = PHONE.screen.w / 402;
const SHOT = { w: 390, h: 844, roles: 48 };
/** The role row leaves a faint line in the first pixels under it, so this much more is hidden behind the header colour. */
const TRIM = 3;
/** What is left above the app once its picture fills the width: 54 points, the strip the island and the clock sit in. */
const STATUS = PHONE.screen.h - (PHONE.screen.w * (SHOT.h - SHOT.roles)) / SHOT.w;

const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 150;
};

/**
 * A real app screen inside the phone. The demo's role row is left out, because a client's own app does not have it; the
 * clock and the island sit in the space above the app, so they never cover it. `barColor` (#rrggbb) carries the colour
 * of the app's header up behind them. `crop` shows only the top of the phone, that many millimetres of the real one.
 */
export function PhoneMockup({ src, widthMm, barColor, crop }: { src: string; widthMm: number; barColor: string; crop?: number }) {
  const k = widthMm / PHONE.w;
  const mm = (v: number) => `${+(v * k).toFixed(3)}mm`;
  const side = (PHONE.w - PHONE.screen.w) / 2;
  const top = (PHONE.h - PHONE.screen.h) / 2;
  const ink = isDark(barColor) ? "#fff" : "#111";
  const { island, camera, button, edge, corner, screen } = PHONE;
  const midY = island.top + island.h / 2;
  return (
    <span className="relative block shrink-0" style={{ width: mm(PHONE.w), height: mm(crop ?? PHONE.h), clipPath: crop ? "inset(-12mm -12mm 0 -12mm)" : undefined }}>
      <span className="absolute left-0 top-0 block" style={{ width: mm(PHONE.w), height: mm(PHONE.h) }}>
        {button.left.map(([y, h]) => (
          <span key={y} className="absolute bg-[#a9abae]" style={{ left: mm(-button.out), top: mm(y), width: mm(button.out * 2), height: mm(h), borderRadius: mm(0.4) }} />
        ))}
        {button.right.map(([y, h]) => (
          <span key={y} className="absolute bg-[#a9abae]" style={{ right: mm(-button.out), top: mm(y), width: mm(button.out * 2), height: mm(h), borderRadius: mm(0.4) }} />
        ))}
        <span
          className="absolute inset-0"
          style={{ borderRadius: mm(corner), background: "#d9dbdd", boxShadow: `inset 0 0 0 ${mm(0.28)} #a9abae, 0 3mm 8mm -3mm rgba(0,0,0,.45)` }}
        />
        <span className="absolute bg-black" style={{ inset: mm(edge), borderRadius: mm(corner - edge) }} />
        <span className="absolute block overflow-hidden" style={{ left: mm(side), top: mm(top), width: mm(screen.w), height: mm(screen.h), borderRadius: mm(corner - side), background: barColor }}>
          <span className="absolute inset-x-0 bottom-0 block overflow-hidden" style={{ top: mm(STATUS + (TRIM * PHONE.screen.w) / SHOT.w) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="absolute left-0 top-0 w-full max-w-none" style={{ transform: `translateY(-${((SHOT.roles + TRIM) / SHOT.h) * 100}%)` }} />
          </span>
          <svg aria-hidden viewBox={`0 0 ${screen.w} ${STATUS}`} className="absolute left-0 top-0 block" style={{ width: mm(screen.w), height: mm(STATUS) }}>
            <text x={12.7} y={midY + 1.02} textAnchor="middle" fontSize={17 * POINT} fontWeight={600} fill={ink} style={{ fontFamily: "Inter, 'Helvetica Neue', Arial, sans-serif", letterSpacing: 0 }}>9:41</text>
            <g fill={ink}>
              {[0.75, 1.15, 1.6, 2.05].map((h, i) => <rect key={h} x={47.6 + i * 0.83} y={midY + 1.02 - h} width={0.55} height={h} rx={0.16} />)}
              <g fill="none" stroke={ink} strokeWidth={0.44}>
                <path d={`M52 ${midY - 0.28}a2 2 0 0 1 2.7 0`} />
                <path d={`M52.6 ${midY + 0.3}a1.1 1.1 0 0 1 1.5 0`} />
              </g>
              <circle cx={53.35} cy={midY + 0.8} r={0.27} />
              <rect x={55.8} y={midY - 1.02} width={3.8} height={2.05} rx={0.62} />
              <rect x={59.8} y={midY - 0.36} width={0.25} height={0.72} rx={0.12} />
            </g>
            <rect x={(screen.w - island.w) / 2} y={island.top} width={island.w} height={island.h} rx={island.h / 2} fill="#000" />
            <circle cx={screen.w / 2 + camera.fromCentre} cy={midY} r={camera.size / 2} fill="#0c1026" />
            <circle cx={screen.w / 2 + camera.fromCentre} cy={midY} r={camera.size / 4} fill="#1c2560" />
          </svg>
        </span>
      </span>
    </span>
  );
}
