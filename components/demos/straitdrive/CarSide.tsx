/**
 * Side view of a car (SVG 360 × 160, facing right): one profile per body (city hatchback,
 * saloon, SUV, MPV, hot hatch, rear-engined sports coupé, super-SUV), with wheel arches,
 * split side windows, mirror, handles, lights, alloy wheels and, for the sporty ones, coloured
 * brake callipers. Painted with `color`; `spin` (a counter) makes the wheels turn once when the
 * colour changes. Decorative by default; pass `label` to give it a role="img".
 *
 * Kept light (30 of them on the page): the gradients are shared (<CarSideDefs />, once per page)
 * and the parts of the same colour are drawn as one path.
 */
import type { Body } from "@/lib/demos/straitdrive/fleet";

type Wheel = { x: number; y: number; r: number };
type Rim = "silver" | "sport" | "dark";

type Shape = {
  /** Outline of the body, wheel arches cut out (the arches are centred on the wheels). */
  body: string;
  /** Arch radius (wheel radius + clearance). */
  arch: number;
  /** Side windows, one sub-path each (the gaps between them are the pillars). */
  glass: string;
  /** Panel gaps (doors, bonnet). */
  lines: string;
  handles: string;
  mirror: string;
  head: string;
  tail: string;
  /** Light line along the flank. */
  crease: string;
  wheels: [Wheel, Wheel];
  rim: Rim;
  /** Brake calliper colour. */
  caliper?: string;
  /** Black plastic on the arches and sills (SUVs). */
  cladding?: boolean;
  /** Roof bars / rear spoiler (stroke path). */
  roof?: string;
};

const SHAPES: Record<Body, Shape> = {
  city: {
    body: "M62 128 Q56 114 60 100 L64 86 Q70 64 90 56 Q104 50 124 50 L180 49 Q198 49 212 60 L238 82 Q276 86 300 92 Q314 96 316 110 L316 124 Q316 130 308 130 L287 130 A25 25 0 0 0 237 130 L125 130 A25 25 0 0 0 75 130 L68 130 Q62 130 62 128 Z",
    arch: 25,
    glass: "M76 82 Q82 66 94 60 L104 58 L106 82 Z M112 82 L110 56 L156 55 L158 82 Z M164 82 L162 55 L180 54 Q196 55 208 64 L226 82 Z",
    lines: "M160 84 V128 M108 84 L109 110",
    handles: "M136 90h12 M190 90h12",
    mirror: "M220 80 q8 -5 15 -1 l-2 7 h-11 z",
    head: "M294 92 Q308 95 313 103 L299 104 Q291 99 294 92 Z",
    tail: "M60 88 L72 86 L72 100 L61 100 Z",
    crease: "M66 102 Q190 96 312 106",
    wheels: [
      { x: 100, y: 127, r: 21 },
      { x: 262, y: 127, r: 21 },
    ],
    rim: "silver",
  },
  sedan: {
    body: "M24 126 Q18 116 20 102 L24 92 Q26 86 36 85 L78 82 Q96 78 108 66 Q122 54 146 51 L206 50 Q226 50 242 60 L270 82 Q312 86 334 92 Q346 96 346 110 L346 120 Q346 128 338 128 L305 128 A25 25 0 0 0 255 128 L113 128 A25 25 0 0 0 63 128 L30 128 Q24 128 24 126 Z",
    arch: 25,
    glass: "M102 82 Q114 66 128 59 L142 57 L145 82 Z M151 82 L149 56 L196 54 L198 82 Z M204 82 L202 54 L210 54 Q228 54 240 63 L262 82 Z",
    lines: "M200 84 V128 M147 84 V126",
    handles: "M174 92h12 M226 92h12",
    mirror: "M256 80 q8 -5 15 -1 l-2 7 h-11 z",
    head: "M324 92 Q339 95 344 104 L330 105 Q321 99 324 92 Z",
    tail: "M21 92 L36 90 L36 102 L23 102 Z",
    crease: "M34 100 Q190 94 342 106",
    wheels: [
      { x: 88, y: 126, r: 22 },
      { x: 280, y: 126, r: 22 },
    ],
    rim: "silver",
  },
  suv: {
    body: "M28 118 Q22 108 24 94 L28 70 Q32 54 46 50 Q66 45 94 44 L212 43 Q232 43 246 53 L280 80 Q316 84 334 92 Q344 98 344 110 L344 116 Q344 122 336 122 L314 122 A30 30 0 0 0 254 122 L118 122 A30 30 0 0 0 58 122 L34 122 Q28 122 28 118 Z",
    arch: 30,
    glass: "M40 80 Q42 60 52 55 L80 52 L84 80 Z M90 80 L88 51 L150 50 L152 80 Z M158 80 L156 50 L210 49 Q228 49 240 59 L266 80 Z",
    lines: "M154 82 V118 M86 82 L88 108",
    handles: "M128 90h14 M190 90h14",
    mirror: "M260 78 q9 -5 16 -1 l-2 8 h-12 z",
    head: "M318 88 Q335 92 340 102 L324 103 Q315 96 318 88 Z",
    tail: "M25 66 L38 64 L38 86 L27 86 Z",
    crease: "M30 96 Q190 90 340 100",
    wheels: [
      { x: 88, y: 119, r: 26 },
      { x: 284, y: 119, r: 26 },
    ],
    rim: "silver",
    cladding: true,
    roof: "M66 40 H204",
  },
  van: {
    body: "M20 122 Q14 110 16 92 L20 58 Q22 42 38 40 L210 38 Q226 38 238 48 L276 80 Q318 84 336 92 Q346 96 346 110 L346 120 Q346 128 338 128 L314 128 A27 27 0 0 0 262 128 L110 128 A27 27 0 0 0 58 128 L26 128 Q20 128 20 122 Z",
    arch: 27,
    glass: "M32 76 Q32 52 42 47 L80 46 L82 76 Z M88 76 L86 46 L150 45 L152 76 Z M158 76 L156 45 L208 44 Q222 44 232 53 L264 78 Z",
    lines: "M154 78 V124 M84 78 V106",
    handles: "M128 86h14 M190 86h14",
    mirror: "M262 76 q9 -5 16 -1 l-2 8 h-12 z",
    head: "M324 90 Q340 94 344 104 L328 105 Q319 98 324 90 Z",
    tail: "M17 58 L30 56 L30 80 L19 80 Z",
    crease: "M22 96 Q190 90 342 102",
    wheels: [
      { x: 84, y: 125, r: 23 },
      { x: 288, y: 125, r: 23 },
    ],
    rim: "silver",
    roof: "M56 35 H200",
  },
  hothatch: {
    body: "M50 126 Q44 112 48 98 L52 86 Q60 66 80 58 Q96 52 118 52 L176 51 Q198 51 214 63 L244 86 Q288 90 312 97 Q326 101 326 114 L326 122 Q326 130 318 130 L294 130 A26 26 0 0 0 242 130 L120 130 A26 26 0 0 0 68 130 L56 130 Q50 130 50 126 Z",
    arch: 26,
    glass: "M66 84 Q72 68 84 62 L98 60 L100 84 Z M106 84 L104 58 L154 57 L156 84 Z M162 84 L160 57 L176 56 Q196 57 210 67 L232 85 Z",
    lines: "M158 86 V128 M102 86 L103 110",
    handles: "M132 92h12 M188 92h12",
    mirror: "M228 83 q8 -5 15 -1 l-2 7 h-11 z",
    head: "M300 95 Q318 99 322 107 L306 108 Q297 102 300 95 Z",
    tail: "M49 86 L64 84 L64 96 L51 98 Z",
    crease: "M58 104 Q190 98 322 110",
    wheels: [
      { x: 94, y: 127, r: 22 },
      { x: 268, y: 127, r: 22 },
    ],
    rim: "dark",
    caliper: "#C8102E",
    roof: "M74 57 L104 52",
  },
  // Rear-engined sports coupé: round front wing and headlamp, one sweeping roof line down to the tail
  coupe: {
    body: "M24 118 Q20 106 28 98 Q38 88 56 84 Q96 64 136 56 Q160 52 182 53 Q200 55 214 66 L232 82 Q258 84 286 88 Q316 92 332 102 Q342 108 342 116 L342 120 Q342 128 334 128 L302 128 A26 26 0 0 0 250 128 L126 128 A26 26 0 0 0 74 128 L30 128 Q24 128 24 118 Z",
    arch: 26,
    glass: "M106 82 Q118 70 134 62 L138 82 Z M144 82 L142 60 Q162 56 182 57 Q196 58 206 66 L222 82 Z",
    lines: "M140 84 L138 120 M228 86 L232 118",
    handles: "M190 92h14",
    mirror: "M218 80 q8 -5 15 -1 l-2 7 h-11 z",
    head: "M313 95a7 5 0 1 0 14 0a7 5 0 1 0 -14 0Z",
    tail: "M23 104 L46 94 L48 99 L25 109 Z",
    crease: "M44 104 Q130 94 236 100 Q290 102 336 112",
    wheels: [
      { x: 100, y: 125, r: 23 },
      { x: 276, y: 125, r: 23 },
    ],
    rim: "sport",
    caliper: "#C8102E",
  },
  // Super-SUV: high waist, coupé roof falling to a spoiler, sharp lights, black lower body
  supersuv: {
    body: "M20 120 Q14 108 18 94 L24 78 Q30 66 48 62 L92 48 Q116 42 150 41 L206 41 Q230 42 248 54 L282 78 L334 86 Q346 90 348 104 L348 120 Q348 128 340 128 L316 128 A30 30 0 0 0 256 128 L118 128 A30 30 0 0 0 58 128 L26 128 Q20 128 20 120 Z",
    arch: 30,
    glass: "M58 76 L64 66 L96 54 L100 76 Z M106 76 L104 52 Q120 46 150 46 L156 76 Z M162 76 L160 46 L204 46 Q224 47 240 58 L264 76 Z",
    lines: "M158 78 V120 M102 78 L104 102",
    handles: "M132 86h14 M196 86h14",
    mirror: "M262 74 q9 -5 16 -1 l-2 8 h-12 z",
    head: "M316 86 L343 92 L341 99 L320 94 Z",
    tail: "M19 82 L44 74 L44 81 L19 89 Z",
    crease: "M24 90 L150 84 L342 96",
    wheels: [
      { x: 88, y: 122, r: 26 },
      { x: 286, y: 122, r: 26 },
    ],
    rim: "dark",
    caliper: "#F2B705",
    cladding: true,
    roof: "M40 61 L60 56",
  },
};

const GLOSS = "sd-car-gloss";
const GLASS = "sd-car-glass";

/** The shared gradients: render once on the page, before any <CarSide />. */
export function CarSideDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <linearGradient id={GLOSS} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".42" stopColor="#fff" stopOpacity=".04" />
          <stop offset=".62" stopColor="#000" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id={GLASS} x1="0" y1="0" x2=".35" y2="1">
          <stop offset="0" stopColor="#4A5A6E" />
          <stop offset=".55" stopColor="#1E2836" />
          <stop offset="1" stopColor="#121820" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Circle as a path segment, so several circles fit in one <path>. */
const ring = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
/** Upper half-disc: the dark wheel well behind the tyre. */
const well = (x: number, base: number, r: number) => `M${x + r} ${base}A${r} ${r} 0 0 0 ${x - r} ${base}Z`;
/** n spokes from the hub to radius `to`. */
const spokes = (w: Wheel, n: number, to: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const f = (k: number) => `${(w.x + Math.cos(a) * w.r * k).toFixed(1)} ${(w.y + Math.sin(a) * w.r * k).toFixed(1)}`;
    return `M${f(0.2)}L${f(to)}`;
  }).join("");

const RIMS: Record<Rim, { face: string; spoke: string; n: number; width: number }> = {
  silver: { face: "#B9BEC6", spoke: "#E6E8EC", n: 5, width: 0.2 },
  sport: { face: "#5C626B", spoke: "#D9DCE1", n: 5, width: 0.16 },
  dark: { face: "#26292E", spoke: "#5E646D", n: 10, width: 0.08 },
};

/** Tyres, rims, callipers, spokes and hubs. */
function Wheels({ wheels, rim, caliper }: { wheels: Wheel[]; rim: Rim; caliper?: string }) {
  const s = RIMS[rim];
  return (
    <>
      <path d={wheels.map((w) => ring(w.x, w.y, w.r)).join("")} fill="#161618" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.92)).join("")} fill="none" stroke="#2C2C30" strokeWidth="1.5" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.66)).join("")} fill={s.face} />
      {caliper && <path d={wheels.map((w) => `M${w.x - w.r * 0.5} ${w.y - w.r * 0.18}a${w.r * 0.52} ${w.r * 0.52} 0 0 1 ${w.r * 0.36} ${-w.r * 0.38}`).join("")} stroke={caliper} strokeWidth={wheels[0].r * 0.16} strokeLinecap="round" fill="none" />}
      <path d={wheels.map((w) => spokes(w, s.n, 0.64)).join("")} stroke={s.spoke} strokeWidth={wheels[0].r * s.width} strokeLinecap="round" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.66)).join("")} fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="1.2" />
      <path d={wheels.map((w) => ring(w.x, w.y, w.r * 0.17)).join("")} fill="#3A3E45" stroke={s.spoke} strokeWidth="1" />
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
  const base = s.wheels[0].y + 3;
  const left = Math.min(...s.wheels.map((w) => w.x)) - s.arch - 22;
  const right = Math.max(...s.wheels.map((w) => w.x)) + s.arch + 22;
  return (
    <svg viewBox="0 0 360 160" className={`block h-auto w-full ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <ellipse cx={(left + right) / 2} cy={s.wheels[0].y + s.wheels[0].r} rx={(right - left) / 2} ry="7" fill="#000" opacity={shadow} />
      {s.roof && <path d={s.roof} stroke="#1E1F23" strokeWidth="4" strokeLinecap="round" />}
      <path d={s.wheels.map((w) => well(w.x, base, s.arch)).join("")} fill="#0E0E10" />
      <path d={s.body} fill={color} style={{ transition: "fill .5s ease" }} />
      <path d={s.body} fill={`url(#${GLOSS})`} />
      {s.cladding && (
        <path
          d={`${s.wheels.map((w) => `M${w.x + s.arch} ${base}A${s.arch} ${s.arch} 0 0 0 ${w.x - s.arch} ${base}`).join("")}M${s.wheels[0].x + s.arch + 2} ${base - 3}H${s.wheels[1].x - s.arch - 2}`}
          fill="none"
          stroke="#25262A"
          strokeWidth="7"
        />
      )}
      <path d={s.crease} fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
      <path d={s.glass} fill={`url(#${GLASS})`} stroke="#0B0D10" strokeWidth="2" strokeLinejoin="round" />
      <path d={s.lines} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.4" />
      <path d={s.handles} stroke="#000" strokeOpacity=".35" strokeWidth="3" strokeLinecap="round" />
      <path d={s.mirror} fill={color} stroke="#000" strokeOpacity=".3" strokeWidth="1" style={{ transition: "fill .5s ease" }} />
      <path d={s.head} fill="#FFF4D2" stroke="#9A8F70" strokeWidth=".8" />
      <path d={s.tail} fill="#D3261B" stroke="#7A120C" strokeWidth=".8" />
      {spin ? (
        s.wheels.map((w, i) => (
          <g key={`${i}-${spin}`} className="sd-wheel-spin">
            <Wheels wheels={[w]} rim={s.rim} caliper={s.caliper} />
          </g>
        ))
      ) : (
        <Wheels wheels={s.wheels} rim={s.rim} caliper={s.caliper} />
      )}
    </svg>
  );
}
