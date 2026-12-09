/**
 * The Tangier corniche behind the hero (SVG, 1440 × 700, from the mock-up): sky, sun or moon,
 * sea with reflections, the Spanish coast far away, the hill and its white town, palm trees,
 * street lamps. Every colour is a CSS variable of the current mood (themes.ts), so changing
 * the pick-up time re-colours the scene with a 600 ms transition.
 * Two framings: centred from tablet up, the sea / sun / palm side on phones.
 */
const v = (name: string) => `var(--sd-${name})`;

// Houses of the town on the hill: x, y (top), width, height
const HOUSES: [number, number, number, number][] = [
  [92, 452, 26, 20],
  [124, 436, 22, 26],
  [150, 420, 28, 22],
  [184, 406, 20, 26],
  [210, 398, 30, 20],
  [246, 384, 24, 24],
  [276, 372, 22, 22],
  [306, 360, 28, 22],
  [340, 352, 22, 24],
  [368, 372, 26, 22],
  [398, 396, 22, 24],
  [60, 466, 24, 18],
  [160, 448, 24, 22],
  [232, 420, 26, 22],
  [300, 400, 24, 22],
  [346, 392, 24, 20],
  [420, 430, 24, 22],
  [198, 438, 22, 20],
  [270, 410, 22, 20],
];
// Lit windows (night / sunset): x, y
const WINDOWS: [number, number][] = [
  [150, 420],
  [210, 404],
  [260, 392],
  [320, 380],
  [360, 400],
  [100, 446],
  [130, 442],
  [190, 412],
  [252, 390],
  [314, 366],
  [374, 378],
  [404, 402],
  [166, 454],
  [238, 426],
  [306, 406],
  [352, 398],
  [426, 436],
  [204, 444],
  [276, 416],
  [64, 470],
];
const STARS: [number, number, number][] = [
  [120, 80, 1.5],
  [340, 140, 1.2],
  [560, 60, 1.6],
  [760, 180, 1.1],
  [920, 90, 1.4],
  [1180, 60, 1.2],
  [1320, 160, 1.5],
  [680, 250, 1],
  [250, 260, 1.1],
  [460, 200, 1],
  [1040, 220, 1.2],
  [1400, 90, 1],
  [60, 180, 1.2],
  [860, 40, 1],
];

function Palm({ x, flip = false }: { x: number; flip?: boolean }) {
  // Mock-up palm (trunk + 4 fronds), drawn at x = 180, mirrored for the right one
  return (
    <g transform={flip ? `translate(${x + 180} 0) scale(-1 1) translate(-180 20)` : `translate(${x - 180} 0)`} style={{ fill: v("palm") }}>
      <path d="M150 700 Q160 600 176 520 L184 520 Q170 600 162 700 Z" />
      <path d="M180 520 Q130 500 96 526 Q140 506 180 524 Z M180 520 Q230 492 268 516 Q224 502 182 524 Z M180 520 Q150 470 116 470 Q156 482 180 522 Z M180 520 Q214 466 250 462 Q210 482 182 522 Z" />
    </g>
  );
}

function Scene({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v("s1") }} />
          <stop offset=".55" style={{ stopColor: v("s2") }} />
          <stop offset="1" style={{ stopColor: v("s3") }} />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: v("sea1") }} />
          <stop offset="1" style={{ stopColor: v("sea2") }} />
        </linearGradient>
        <radialGradient id={`${id}lamp`}>
          <stop offset="0" stopColor="#FFD98A" stopOpacity=".7" />
          <stop offset="1" stopColor="#FFD98A" stopOpacity="0" />
        </radialGradient>
        {/* Crescent: the disc minus an offset disc, only at night */}
        <mask id={`${id}moon`} maskContentUnits="userSpaceOnUse">
          <rect x="-2" y="-2" width="4" height="4" fill="#fff" />
          <circle cx=".42" cy="-.28" r=".92" fill="#000" style={{ opacity: v("moon") }} />
        </mask>
      </defs>
      <rect width="1440" height="560" fill={`url(#${id}sky)`} />
      <g fill="#FFF" style={{ opacity: v("stars") }}>
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g
        style={{
          transform: `translate(${v("sun-x")}, ${v("sun-y")}) scale(${v("sun-r")})`,
        }}
      >
        <circle r="1" style={{ fill: v("sun") }} mask={`url(#${id}moon)`} />
      </g>
      {/* Spanish coast */}
      <path d="M600 520 Q700 470 820 488 Q900 470 1000 492 Q1120 462 1260 486 Q1360 470 1440 482 V560 H600 Z" style={{ fill: v("far") }} />
      <rect y="540" width="1440" height="160" fill={`url(#${id}sea)`} />
      <path d="M940 562 H1080 M960 586 H1060 M985 610 H1035 M1000 636 H1020" style={{ stroke: v("sun") }} strokeWidth="4" strokeLinecap="round" opacity=".55" />
      {/* Hill and the white town (a little lower than in the mock-up: the hero text sits above it) */}
      <g transform="translate(0 72)">
        <path d="M0 470 L60 430 L90 444 L120 400 L150 410 L180 380 L230 396 L270 360 L300 372 L340 340 L380 360 L420 420 L470 470 L520 540 L520 700 H0 Z" style={{ fill: v("hill") }} />
        <g fill="#F4EEE4" style={{ opacity: v("houses") }}>
          {HOUSES.map(([x, y, w, h]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1" />
          ))}
          <rect x="282" y="330" width="8" height="42" />
          <rect x="279" y="326" width="14" height="6" />
        </g>
        <g fill="#FFD98A" style={{ opacity: v("lights") }}>
          {WINDOWS.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="4" height="5" />
          ))}
        </g>
      </g>
      {/* Promenade wall along the road */}
      <rect y="672" width="1440" height="28" style={{ fill: v("curb") }} opacity=".55" />
      {/* Street lamps */}
      <g style={{ opacity: v("lights") }}>
        <circle cx="300" cy="700" r="120" fill={`url(#${id}lamp)`} />
        <circle cx="1140" cy="700" r="120" fill={`url(#${id}lamp)`} />
      </g>
      <path d="M300 700 V560 h18 M1140 700 V560 h18" stroke="#2A2430" strokeWidth="5" fill="none" />
      <circle cx="318" cy="562" r="6" style={{ fill: v("lamp") }} />
      <circle cx="1158" cy="562" r="6" style={{ fill: v("lamp") }} />
      <Palm x={180} />
      <Palm x={1280} flip />
    </>
  );
}

export function CornicheSky({ className = "" }: { className?: string }) {
  return (
    <div className={`sd-sky pointer-events-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 hidden size-full md:block">
        <Scene id="sdd" />
      </svg>
      <svg viewBox="0 0 1440 700" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 size-full md:hidden">
        <Scene id="sdm" />
      </svg>
    </div>
  );
}

/** The road under the sky: asphalt, kerb, animated lane marking. */
export function CornicheRoad({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMin slice" className={`sd-sky ${className}`} aria-hidden="true">
      <rect width="1440" height="200" style={{ fill: v("road") }} />
      <rect width="1440" height="6" style={{ fill: v("curb") }} />
      <path d="M-40 112 H1480" style={{ stroke: v("lane") }} strokeWidth="6" strokeDasharray="60 60" className="sd-lane" />
    </svg>
  );
}
