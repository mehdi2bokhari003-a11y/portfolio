/**
 * Side view of a car (SVG 360 × 160), from the validated mock-up (Car.dc.html): city car,
 * sedan and SUV, plus a low coupé for the prestige cars. Painted with `color`; `spin`
 * (a counter) makes the wheels turn once when the colour changes.
 * Decorative by default; pass `label` to give it a role="img".
 *
 * Kept light (30 of them on the page): the gloss gradient is shared (<CarSideDefs />, once per
 * page) and still wheels are drawn with 4 paths in all; only turning wheels get their own group.
 */
import type { Body } from "@/lib/demos/straitdrive/fleet";

type Wheel = { x: number; y: number; r: number };
type Shape = { body: string; windows: string; glints: string; lines: string; head: string; tail: string; wheels: [Wheel, Wheel]; shadow: { cx: number; cy: number; rx: number }; rail?: boolean; sill?: boolean };

const SHAPES: Record<Body, Shape> = {
  suv: {
    body: "M18 116 L20 88 Q22 76 36 74 L84 70 L112 38 Q118 32 130 32 L262 32 Q276 32 286 42 L310 70 L334 76 Q346 80 346 96 L346 120 Q346 128 338 128 L24 128 Q18 128 18 116 Z",
    windows: "M120 68 L136 40 H196 V68 Z M204 40 H258 Q268 40 276 50 L292 68 H204 Z",
    glints: "M140 42 L130 62 M210 42 L206 62",
    lines: "M200 36 V122 M118 74 V120",
    head: "M334 84 h12 v10 h-14 z",
    tail: "M20 86 h10 v12 h-12 z",
    wheels: [
      { x: 86, y: 126, r: 26 },
      { x: 280, y: 126, r: 26 },
    ],
    shadow: { cx: 182, cy: 148, rx: 168 },
    rail: true,
    sill: true,
  },
  city: {
    body: "M40 112 Q38 92 56 88 L104 80 Q128 50 160 46 L222 46 Q250 48 270 78 L304 88 Q320 92 320 108 L320 120 Q320 126 312 126 L46 126 Q40 126 40 112 Z",
    windows: "M112 80 Q132 56 160 52 L190 52 V80 Z M198 52 L222 52 Q244 54 260 80 L198 80 Z",
    glints: "M150 56 L138 74",
    lines: "M194 50 V122",
    head: "M310 96 h10 v8 h-12 z",
    tail: "M42 96 h8 v10 h-10 z",
    wheels: [
      { x: 98, y: 124, r: 22 },
      { x: 262, y: 124, r: 22 },
    ],
    shadow: { cx: 180, cy: 146, rx: 146 },
  },
  sedan: {
    body: "M20 112 Q18 96 34 92 L92 84 Q118 56 150 50 L232 48 Q262 50 286 80 L330 88 Q346 92 346 108 L346 118 Q346 126 338 126 L24 126 Q18 126 20 112 Z",
    windows: "M104 84 Q124 60 152 56 L198 55 V84 Z M206 55 L230 55 Q254 58 272 84 L206 84 Z",
    glints: "M144 58 L130 78 M214 57 L208 78",
    lines: "M202 54 V122 M106 88 V122",
    head: "M336 96 h10 v8 h-12 z",
    tail: "M22 98 h8 v10 h-10 z",
    wheels: [
      { x: 90, y: 124, r: 23 },
      { x: 278, y: 124, r: 23 },
    ],
    shadow: { cx: 182, cy: 146, rx: 168 },
  },
  // Prestige: low roof, long bonnet, fastback sloping down to the tail
  coupe: {
    body: "M16 110 Q14 96 30 92 L70 86 Q120 56 168 54 L210 54 Q252 58 286 88 L334 96 Q348 100 348 112 L348 118 Q348 126 340 126 L22 126 Q16 126 16 110 Z",
    windows: "M92 86 Q128 62 168 60 L196 60 V88 Z M204 60 L212 60 Q244 64 268 88 L204 88 Z",
    glints: "M150 62 L136 82",
    lines: "M200 60 V122",
    head: "M336 102 h12 v7 h-14 z",
    tail: "M18 98 h10 v8 h-12 z",
    wheels: [
      { x: 84, y: 124, r: 23 },
      { x: 284, y: 124, r: 23 },
    ],
    shadow: { cx: 182, cy: 146, rx: 170 },
  },
};

const GLOSS = "sd-car-gloss";

/** The shared gloss gradient: render once on the page, before any <CarSide />. */
export function CarSideDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <linearGradient id={GLOSS} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Circle as a path segment, so several circles fit in one <path>. */
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
const cross = (x: number, y: number, r: number) => `M${x - r * 0.5} ${y}H${x + r * 0.5}M${x} ${y - r * 0.5}V${y + r * 0.5}`;

/** Tyres, hubs, spokes and caps of one or two wheels: 4 paths. */
function Wheels({ wheels }: { wheels: Wheel[] }) {
  return (
    <>
      <path d={wheels.map((w) => ring(w.x, w.y, w.r)).join("")} fill="#141416" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.54)).join("")} fill="#C9CCD3" />
      <path d={wheels.map((w) => cross(w.x, w.y, w.r)).join("")} stroke="#8A8F98" strokeWidth="2" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.2)).join("")} fill="#5A5E66" />
    </>
  );
}

type Props = {
  body: Body;
  color: string;
  label?: string;
  shadow?: number;
  spin?: number;
  className?: string;
};

export function CarSide({ body, color, label, shadow = 0.25, spin = 0, className = "" }: Props) {
  const s = SHAPES[body];
  return (
    <svg viewBox="0 0 360 160" className={`block h-auto w-full ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <ellipse cx={s.shadow.cx} cy={s.shadow.cy} rx={s.shadow.rx} ry="8" fill="#000" opacity={shadow} />
      {s.rail && <path d="M120 26 H272" stroke="#2A2A2E" strokeWidth="4" strokeLinecap="round" />}
      <path d={s.body} fill={color} style={{ transition: "fill .5s ease" }} />
      <path d={s.body} fill={`url(#${GLOSS})`} />
      <path d={s.windows} fill="#1B2430" />
      <path d={s.glints} stroke="#fff" strokeOpacity=".25" strokeWidth="5" />
      <path d={s.lines} stroke="#000" strokeOpacity=".18" strokeWidth="2" />
      {s.sill && <path d="M18 104 H346" stroke="#000" strokeOpacity=".22" strokeWidth="10" />}
      <path d={s.head} fill="#FFE9A8" />
      <path d={s.tail} fill="#E0412E" />
      {spin ? (
        s.wheels.map((w, i) => (
          <g key={`${i}-${spin}`} className="sd-wheel-spin">
            <Wheels wheels={[w]} />
          </g>
        ))
      ) : (
        <Wheels wheels={s.wheels} />
      )}
    </svg>
  );
}
