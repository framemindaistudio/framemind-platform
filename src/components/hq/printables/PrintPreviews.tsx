/**
 * Hand-drawn style miniature previews for the Print Studio cards.
 * Pure SVG (no state, server-safe); everything inherits currentColor so it themes with the card.
 */

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 160 112" role="img" aria-label={label} className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <pattern id="pv-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <path d="M0 0v5" strokeWidth="0.7" opacity="0.55" />
        </pattern>
      </defs>
      {children}
    </svg>
  );
}

const Page = ({ x = 46, w = 68 }: { x?: number; w?: number }) => <rect x={x} y="6" width={w} height="100" rx="1.5" fill="var(--color-paper-50, #fbf9f4)" />;
const Lines = ({ x, y, w, n, gap = 4 }: { x: number; y: number; w: number; n: number; gap?: number }) => (
  <g strokeWidth="0.8" opacity="0.7">
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={`M${x} ${y + i * gap}h${i === n - 1 ? w * 0.6 : w}`} />
    ))}
  </g>
);
const Tick = ({ x, y }: { x: number; y: number }) => <rect x={x} y={y} width="4" height="4" rx="0.6" />;
const Face = ({ cx, cy, mood }: { cx: number; cy: number; mood: -1 | 0 | 1 }) => (
  <g strokeWidth="0.8">
    <circle cx={cx} cy={cy} r="4" />
    <path d={`M${cx - 1.6} ${cy - 1}v0.1M${cx + 1.6} ${cy - 1}v0.1`} strokeWidth="1.1" />
    <path d={mood > 0 ? `M${cx - 2} ${cy + 1}q2 2.6 4 0` : mood < 0 ? `M${cx - 2} ${cy + 2.4}q2 -2.6 4 0` : `M${cx - 2} ${cy + 1.6}h4`} />
  </g>
);

/** An A3 landscape sheet with its fold line: back cover on the left half, front cover on the right. */
const Spread = () => (
  <>
    <rect x="12" y="8" width="136" height="96" rx="1.5" fill="var(--color-paper-50, #fbf9f4)" />
    <path d="M80 4v104" strokeDasharray="2.5 2" strokeWidth="0.7" opacity="0.5" />
  </>
);
const PAPER = "var(--color-paper, #f5f1e8)";

/** A folded A4 booklet: dark cover on top, inside pages fanned behind. */
const Booklet = ({ label }: { label: string }) => (
  <Frame label={`Booklet sketch: ${label}`}>
    <rect x="30" y="14" width="60" height="86" rx="1.5" fill="var(--color-paper-50, #fbf9f4)" transform="rotate(-6 60 57)" />
    <rect x="44" y="10" width="60" height="86" rx="1.5" fill="var(--color-paper-50, #fbf9f4)" transform="rotate(-2 74 53)" />
    <rect x="62" y="8" width="62" height="90" rx="1.5" fill="currentColor" opacity="0.9" stroke="none" />
    <g stroke={PAPER}>
      <path d="M69 18h16" strokeWidth="1.6" />
      <path d="M69 66h40M69 72h32" strokeWidth="2.2" />
      <path d="M69 80h46M69 84h38" strokeWidth="0.7" opacity="0.6" />
    </g>
    <text x="69" y="58" fontSize="7" fill={PAPER} stroke="none" fontWeight="700">{label}</text>
  </Frame>
);

/** The standard phone in small: same proportions as PhoneMockup, with its island. */
const Phone = ({ x, y, w }: { x: number; y: number; w: number }) => {
  const h = w * 2.086;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.17} fill="var(--color-paper-50, #fbf9f4)" strokeWidth={w * 0.05} />
      <rect x={x + w * 0.39} y={y + w * 0.075} width={w * 0.22} height={w * 0.085} rx={w * 0.0425} fill="currentColor" stroke="none" />
      <path d={`M${x + w * 0.16} ${y + w * 0.36}h${w * 0.4}`} strokeWidth={w * 0.07} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + w * 0.16} y={y + w * (0.54 + i * 0.44)} width={w * 0.68} height={w * 0.32} rx={w * 0.05} strokeWidth={w * 0.03} opacity="0.6" />
      ))}
    </g>
  );
};

/** A QR code in small: three corner squares and a few dots. */
const Qr = ({ x, y, s }: { x: number; y: number; s: number }) => {
  const u = s / 11;
  const dots = [[4, 0], [6, 1], [5, 3], [4, 5], [0, 5], [2, 4], [6, 5], [8, 4], [10, 5], [5, 7], [7, 7], [9, 8], [4, 9], [6, 10], [8, 10], [10, 9], [10, 7]];
  return (
    <g fill="currentColor" stroke="none">
      <rect x={x - u} y={y - u} width={s + u * 2} height={s + u * 2} rx={u} fill="var(--color-paper-50, #fbf9f4)" />
      {[[0, 0], [8, 0], [0, 8]].map(([a, b]) => (
        <g key={`${a}-${b}`}>
          <rect x={x + (a + 0.25) * u} y={y + (b + 0.25) * u} width={u * 2.5} height={u * 2.5} fill="none" stroke="currentColor" strokeWidth={u * 0.5} />
          <rect x={x + (a + 1) * u} y={y + (b + 1) * u} width={u} height={u} />
        </g>
      ))}
      {dots.map(([a, b]) => (
        <rect key={`${a}-${b}`} x={x + a * u} y={y + b * u} width={u} height={u} />
      ))}
    </g>
  );
};

const previews: Record<string, () => React.ReactNode> = {
  "industry-flyers": () => (
    <Frame label="Flyer sketch: front with three phones and a QR code, back with features and prices">
      <Page x={8} />
      <path d="M8 86V7.5a1.5 1.5 0 0 1 1.5-1.5h65a1.5 1.5 0 0 1 1.5 1.5V86z" fill="currentColor" opacity="0.9" stroke="none" />
      <path d="M14 14h12" stroke={PAPER} strokeWidth="1.4" />
      <path d="M14 23h38M14 29h28" stroke={PAPER} strokeWidth="3" />
      <Phone x={13} y={47} w={16} />
      <Phone x={55} y={47} w={16} />
      <Phone x={31.5} y={37} w={21} />
      <Qr x={14} y={91} s={10} />
      <path d="M30 94h18" strokeWidth="1.6" />
      <path d="M30 99h26" strokeWidth="0.8" opacity="0.6" />
      <Page x={84} />
      <path d="M90 14h34" strokeWidth="2.4" />
      <Lines x={90} y={22} w={26} n={5} gap={5} />
      <Lines x={121} y={22} w={25} n={5} gap={5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={90 + i * 19.5} y="54" width="17" height="30" rx="1.5" strokeWidth="0.8" fill={i === 1 ? "currentColor" : "none"} />
          <g stroke={i === 1 ? PAPER : "currentColor"}>
            <path d={`M${93 + i * 19.5} 60h7`} strokeWidth="0.8" />
            <path d={`M${93 + i * 19.5} 67h11`} strokeWidth="2" />
            <path d={`M${93 + i * 19.5} 74h11M${93 + i * 19.5} 78h8`} strokeWidth="0.7" opacity="0.6" />
          </g>
        </g>
      ))}
      <path d="M90 94h30M90 98h20" strokeWidth="0.8" opacity="0.6" />
    </Frame>
  ),
  "industry-sheet": () => (
    <Frame label="A3 sheet sketch: every industry app in its own box with a phone and a QR code">
      <Page x={44} w={72} />
      <path d="M49 11.5h24" strokeWidth="1.8" />
      {Array.from({ length: 11 }, (_, i) => {
        const wide = i === 0;
        const x = wide || i % 2 ? 48 : 81;
        const y = wide ? 16 : 32.5 + Math.floor((i - 1) / 2) * 14.4;
        const dark = i % 4 === 0 || i % 4 === 3;
        return (
          <g key={i}>
            <rect x={x} y={y} width={wide ? 64 : 31} height={wide ? 15 : 12.9} rx="1" strokeWidth="0.6" fill={dark ? "currentColor" : "none"} />
            <path d={`M${x + 2.5} ${y + 3.5}h${wide ? 18 : 9}`} stroke={dark ? PAPER : "currentColor"} strokeWidth="1.1" />
            <path d={`M${x + 2.5} ${y + 6.5}h${wide ? 13 : 6.5}`} stroke={dark ? PAPER : "currentColor"} strokeWidth="0.6" opacity="0.6" />
            <Phone x={x + (wide ? 34 : 14)} y={y + 1.6} w={wide ? 5.7 : 4.7} />
            <Qr x={x + (wide ? 51 : 22)} y={y + (wide ? 2.8 : 3)} s={wide ? 9.4 : 7} />
          </g>
        );
      })}
    </Frame>
  ),
  "industry-qr-posters": () => (
    <Frame label="Poster sketch: headline, one phone and a large QR code">
      <rect x="52" y="8" width="68" height="96" rx="1.5" fill="var(--color-paper-50, #fbf9f4)" transform="rotate(5 86 56)" />
      <rect x="46" y="6" width="68" height="100" rx="1.5" fill="currentColor" stroke="none" />
      <g stroke={PAPER}>
        <path d="M52 14h12" strokeWidth="1.4" />
        <path d="M52 23h44M52 29.5h32" strokeWidth="3.2" />
        <path d="M82 80h24" strokeWidth="1.8" />
        <path d="M82 85h20" strokeWidth="0.8" opacity="0.7" />
        <path d="M52 99h56" strokeWidth="0.6" opacity="0.6" />
      </g>
      <Phone x={52} y={41} w={25} />
      <Qr x={84} y={49} s={22} />
    </Frame>
  ),
  "booklet-pricing": () => <Booklet label="₹ Prices" />,
  "booklet-studio": () => <Booklet label="Studio profile" />,
  "rate-card": () => (
    <Frame label="Brochure sketch: dark A3 sheet with a price table and a large price on the cover">
      <Spread />
      <rect x="12" y="8" width="136" height="96" rx="1.5" fill="currentColor" opacity="0.9" stroke="none" />
      <g stroke={PAPER}>
        <path d="M80 4v104" strokeDasharray="2.5 2" strokeWidth="0.7" opacity="0.5" />
        <path d="M20 20h22" strokeWidth="1.6" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} strokeWidth="0.8">
            <path d={`M20 ${34 + i * 11}h26`} opacity="0.75" />
            <path d={`M56 ${34 + i * 11}h14`} strokeWidth="1.6" />
            <path d={`M20 ${39 + i * 11}h50`} opacity="0.3" />
          </g>
        ))}
        <rect x="20" y="82" width="50" height="12" strokeWidth="0.8" opacity="0.7" />
        <path d="M90 20h16" strokeWidth="2" />
        <path d="M90 84h40M90 90h28" strokeWidth="0.9" opacity="0.7" />
      </g>
      <text x="90" y="68" fontSize="30" fontWeight="700" fontFamily="monospace" fill={PAPER} stroke="none">
        ₹
      </text>
      <path d="M112 50h26M112 60h20" stroke={PAPER} strokeWidth="2.6" />
    </Frame>
  ),
  "id-cards": () => (
    <Frame label="ID cards sketch: front and back of a CR80 card">
      <rect x="10" y="14" width="64" height="40" rx="3" fill="var(--color-paper-50, #fbf9f4)" />
      <rect x="10" y="14" width="64" height="12" rx="3" fill="currentColor" opacity="0.85" />
      <circle cx="26" cy="38" r="7" />
      <path d="M38 35h28M38 40h20M38 45h24" strokeWidth="0.9" />
      <rect x="86" y="14" width="64" height="40" rx="3" fill="var(--color-paper-50, #fbf9f4)" />
      <path d="M92 24h30M92 29h42M92 34h36" strokeWidth="0.8" opacity="0.7" />
      <rect x="132" y="40" width="12" height="9" fill="url(#pv-hatch)" />
      <rect x="10" y="62" width="64" height="40" rx="3" strokeDasharray="2 2" opacity="0.5" />
      <rect x="86" y="62" width="64" height="40" rx="3" strokeDasharray="2 2" opacity="0.5" />
    </Frame>
  ),
  "visiting-cards": () => (
    <Frame label="Visiting cards sketch: ten cards on a sheet">
      <Page />
      {Array.from({ length: 10 }, (_, i) => {
        const x = 49 + (i % 2) * 31;
        const y = 10 + Math.floor(i / 2) * 19;
        return (
          <g key={i} strokeWidth="0.8">
            <rect x={x} y={y} width="30" height="18" strokeDasharray="2 1.5" />
            <path d={`M${x + 3} ${y + 5}h12`} strokeWidth="1.3" />
            <path d={`M${x + 3} ${y + 9}h8M${x + 3} ${y + 12}h14M${x + 3} ${y + 15}h10`} opacity="0.6" />
          </g>
        );
      })}
    </Frame>
  ),
  letterhead: () => (
    <Frame label="Letterhead sketch: header and footer on a blank page">
      <Page />
      <path d="M52 12h18" strokeWidth="2" />
      <Lines x={92} y={12} w={16} n={3} gap={3} />
      <path d="M52 24h56" strokeWidth="1.3" />
      <circle cx="80" cy="62" r="14" strokeDasharray="1.5 2.5" opacity="0.45" />
      <path d="M52 94h56" strokeWidth="0.8" />
      <path d="M52 98h26M92 98h16" strokeWidth="0.8" opacity="0.6" />
    </Frame>
  ),
  certificate: () => (
    <Frame label="Certificate sketch: framed landscape certificate with seal and QR">
      <rect x="10" y="14" width="140" height="84" fill="var(--color-paper-50, #fbf9f4)" strokeWidth="1.6" />
      <rect x="15" y="19" width="130" height="74" strokeWidth="0.6" />
      <rect x="12.5" y="16.5" width="135" height="79" fill="url(#pv-hatch)" stroke="none" opacity="0.5" />
      <rect x="15" y="19" width="130" height="74" fill="var(--color-paper-50, #fbf9f4)" strokeWidth="0.6" />
      <path d="M62 27h36" strokeWidth="2" />
      <path d="M46 38h68" strokeWidth="1.6" />
      <path d="M58 52h44" strokeWidth="2.4" />
      <path d="M44 56h72" strokeWidth="0.8" />
      <Lines x={52} y={63} w={56} n={2} gap={3.5} />
      <path d="M26 83h30M104 83h30" />
      <rect x="71" y="72" width="18" height="18" fill="url(#pv-hatch)" />
      <rect x="71" y="72" width="18" height="18" />
    </Frame>
  ),
};

/** For a printable with no sketch of its own yet, so its card is never empty. */
const PlainPage = () => (
  <Frame label="Page sketch">
    <Page />
    <path d="M52 16h28" strokeWidth="2.4" />
    <Lines x={52} y={28} w={56} n={14} gap={5} />
  </Frame>
);

export function PrintPreview({ id }: { id: string }) {
  const render = previews[id];
  return <div className="h-full w-full text-graphite">{render ? render() : <PlainPage />}</div>;
}
