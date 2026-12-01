/**
 * Night parking on the Tangier harbour, isometric view (viewBox 1600 × 900).
 * Pure functions: same seed → same SVG on the server and in the browser.
 *
 * World units ≈ metres. x = along the quay, y = towards the viewer, z = up.
 * Two rows of 6 slots: row A (y 0–5, cars nose to the aisle, +y) and row B (y 11–16, nose −y).
 */
import { type Car, type Category, FLEET } from "./fleet";
import { createRng } from "./rng";

export const VIEW_W = 1600;
export const VIEW_H = 900;
const S = 32; // px per metre
const OX = 800;
const OY = 300;
const C = 0.866;

export type Pt = [number, number];
export type Poly = { points: string; fill: string; opacity?: number };

/** World → screen. */
export const P = (x: number, y: number, z = 0): Pt => [OX + (x - y) * C * S, OY + (x + y) * 0.5 * S - z * 0.9 * S];
const pts = (a: Pt[]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const quad = (a: [number, number, number][]) => pts(a.map(([x, y, z]) => P(x, y, z)));

export function shade(hex: string, f: number) {
  const v = parseInt(hex.slice(1), 16);
  const c = (n: number) => Math.max(0, Math.min(255, Math.round(n * f)));
  return `rgb(${c(v >> 16)},${c((v >> 8) & 255)},${c(v & 255)})`;
}

/** Visible faces of a box: top, front (y = y1), side (x = x1). */
function box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, top: string, front: string, side: string): Poly[] {
  return [
    { points: quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]), fill: top },
    { points: quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]), fill: front },
    { points: quad([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]), fill: side },
  ];
}

/** Convex hull (screen points) — used for the car hit areas and outlines. */
function hull(points: Pt[]): Pt[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: Pt[] = [];
  for (const q of p.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

const DIMS: Record<Category, { L: number; W: number; clr: number; body: number; cabinL: number; cabin: number; shift: number }> = {
  city: { L: 3.7, W: 1.7, clr: 0.22, body: 0.55, cabinL: 2.0, cabin: 0.5, shift: -0.2 },
  sedan: { L: 4.4, W: 1.75, clr: 0.22, body: 0.5, cabinL: 2.2, cabin: 0.48, shift: 0 },
  suv: { L: 4.4, W: 1.85, clr: 0.34, body: 0.7, cabinL: 2.6, cabin: 0.55, shift: -0.3 },
  van: { L: 4.5, W: 1.8, clr: 0.3, body: 0.66, cabinL: 3.2, cabin: 0.6, shift: -0.4 },
};

export type CarShape = {
  slug: string;
  row: "A" | "B";
  /** Ground layer: light pool / grey slot / beam (drawn before every car). */
  pool: Poly;
  beam: Poly;
  faces: Poly[];
  lights: Poly[];
  cone: Poly[];
  /** Outline / hit area (screen points). */
  outline: string;
  /** Point above the car, for the floating card (viewBox units). */
  anchor: Pt;
  /** Centre of the car (zoom origin, viewBox units). */
  center: Pt;
  /** Rented: the car is out, only its dashed footprint stays. */
  absent: boolean;
};

const SLOT_W = 2.6;
const GLASS = "#13212c";

function carShape(car: Car, index: number): CarShape {
  const row: "A" | "B" = index < 6 ? "A" : "B";
  const slot = index % 6;
  const d = DIMS[car.category];
  const cx = SLOT_W / 2 + slot * SLOT_W;
  const x0 = cx - d.W / 2;
  const x1 = cx + d.W / 2;
  // Row A: rear against the quay (y≈0.5), nose at +y. Row B: rear at y≈15.5, nose at −y.
  const y0 = row === "A" ? 0.5 : 15.5 - d.L;
  const y1 = y0 + d.L;
  const noseY = row === "A" ? y1 : y0;
  const color = car.colors[0];
  const absent = car.status === "rented";

  const zb0 = d.clr;
  const zb1 = d.clr + d.body;
  // Cabin, shifted towards the rear
  const mid = (y0 + y1) / 2 + (row === "A" ? d.shift : -d.shift);
  const cy0 = mid - d.cabinL / 2;
  const cy1 = mid + d.cabinL / 2;
  const inset = 0.12;

  const faces: Poly[] = absent
    ? []
    : [
        // wheels (dark blocks under the body corners)
        ...box(x1 - 0.05, x1 + 0.02, y0 + 0.5, y0 + 1.15, 0, zb0 + 0.25, "#0b0d10", "#0b0d10", "#16191d"),
        ...box(x1 - 0.05, x1 + 0.02, y1 - 1.15, y1 - 0.5, 0, zb0 + 0.25, "#0b0d10", "#0b0d10", "#16191d"),
        ...box(x0, x1, y0, y1, zb0, zb1, shade(color, 1.08), shade(color, 0.82), shade(color, 0.66)),
        ...box(x0 + inset, x1 - inset, cy0, cy1, zb1, zb1 + d.cabin, shade(color, 0.92), GLASS, "#1b2c39"),
      ];

  // Lights on the visible end: headlights (row A, nose faces the viewer) or tail lights (row B)
  const ly = y1;
  const lz0 = zb0 + d.body * 0.45;
  const lz1 = zb0 + d.body * 0.8;
  const lightColor = row === "A" ? "#fff6d8" : "#ff4b3a";
  const lights: Poly[] = absent
    ? []
    : [
        { points: quad([[x0 + 0.12, ly, lz0], [x0 + 0.5, ly, lz0], [x0 + 0.5, ly, lz1], [x0 + 0.12, ly, lz1]]), fill: lightColor },
        { points: quad([[x1 - 0.5, ly, lz0], [x1 - 0.12, ly, lz0], [x1 - 0.12, ly, lz1], [x1 - 0.5, ly, lz1]]), fill: lightColor },
      ];

  // Headlight beam on the ground, in front of the nose (shown when the car is highlighted)
  const dir = row === "A" ? 1 : -1;
  const beam: Poly = {
    points: quad([[x0 + 0.15, noseY, 0], [x1 - 0.15, noseY, 0], [x1 + 0.9, noseY + dir * 4.6, 0], [x0 - 0.9, noseY + dir * 4.6, 0]]),
    fill: "url(#sd-beam)",
  };

  // Slot light pool (available), grey slot (rented / maintenance)
  const sx0 = slot * SLOT_W + 0.08;
  const sx1 = (slot + 1) * SLOT_W - 0.08;
  const sy0 = row === "A" ? 0 : 11;
  const pool: Poly = {
    points: quad([[sx0, sy0, 0], [sx1, sy0, 0], [sx1, sy0 + 5, 0], [sx0, sy0 + 5, 0]]),
    fill: car.status === "available" ? "url(#sd-slot)" : "#3a4550",
    opacity: car.status === "available" ? 1 : 0.35,
  };

  // Maintenance cone in front of the nose
  const cone: Poly[] = [];
  if (car.status === "maintenance") {
    const kx = cx;
    const ky = noseY + dir * 1.1;
    const [bx, by] = P(kx, ky, 0);
    const [tx, ty] = P(kx, ky, 0.75);
    cone.push({ points: pts([[bx - 10, by], [bx + 10, by], [tx, ty]]), fill: "#ff8a1f" });
    cone.push({ points: pts([[bx - 6, by - 9], [bx + 6, by - 9], [bx + 4, by - 14], [bx - 4, by - 14]]), fill: "#f4f4f4" });
    cone.push({ points: pts([[bx - 13, by + 1], [bx + 13, by + 1], [bx + 13, by + 4], [bx - 13, by + 4]]), fill: "#c25f0c" });
  }

  const corners: Pt[] = [];
  const zTop = absent ? 0 : zb1 + d.cabin;
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [0, zTop]) corners.push(P(x, y, z));
  const outline = pts(hull(corners));
  const center = P(cx, (y0 + y1) / 2, absent ? 0 : zb1);
  const anchor = P(cx, (y0 + y1) / 2, zTop + 0.6);

  return { slug: car.slug, row, pool, beam, faces, lights, cone, outline, anchor, center, absent };
}

export type Scene = {
  stars: { cx: number; cy: number; r: number; o: number }[];
  coast: string;
  coastLights: string;
  reflections: { x: number; y: number; w: number; h: number; o: number }[];
  quay: string;
  asphalt: string;
  markings: string;
  lamps: { pole: string; head: Pt; pool: { cx: number; cy: number; rx: number; ry: number } }[];
  agency: { faces: Poly[]; windows: string; sign: Pt };
  cars: CarShape[];
};

export function buildScene(seed = 7): Scene {
  const rnd = createRng(seed);

  const stars = Array.from({ length: 60 }, () => ({ cx: rnd() * VIEW_W, cy: rnd() * 190, r: +(0.4 + rnd() * 1.1).toFixed(2), o: +(0.25 + rnd() * 0.6).toFixed(2) }));

  // Spanish coast on the horizon, with a few lights
  // Land band between the coast profile and the sea line (y = 244)
  let coast = `M0 244V236`;
  let coastLights = "";
  for (let x = 0; x <= VIEW_W; x += 40) {
    const y = 228 - Math.sin(x / 210) * 14 - Math.sin(x / 67) * 5 - (x > 1050 && x < 1350 ? 22 * Math.sin(((x - 1050) / 300) * Math.PI) : 0);
    coast += `L${x} ${y.toFixed(1)}`;
    if (rnd() < 0.55) coastLights += `M${(x + rnd() * 30).toFixed(1)} ${(y + 4 + rnd() * 8).toFixed(1)}h2v1.4h-2z`;
  }
  coast += `V244Z`;

  // Golden reflections on the water (city and coast lights)
  const reflections = Array.from({ length: 34 }, () => ({ x: rnd() * VIEW_W, y: 250 + rnd() * 600, w: 14 + rnd() * 70, h: 1.3, o: +(0.08 + rnd() * 0.22).toFixed(2) }));

  // Lot: asphalt and quay edge
  const asphalt = quad([[-1.2, -1.2, 0], [23, -1.2, 0], [23, 17.2, 0], [-1.2, 17.2, 0]]);
  const quay = quad([[-1.6, -1.6, 0], [23.4, -1.6, 0], [23.4, 17.6, 0], [-1.6, 17.6, 0]]);

  // Markings: slot separators and the dashed aisle centre line
  let markings = "";
  const line = (a: Pt, b: Pt) => (markings += `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`);
  for (let k = 0; k <= 6; k++) {
    line(P(k * SLOT_W, 0), P(k * SLOT_W, 5));
    line(P(k * SLOT_W, 11), P(k * SLOT_W, 16));
  }
  for (let x = -0.6; x < 22; x += 1.6) line(P(x, 8), P(x + 0.8, 8));

  // Street lamps along the aisle, with their light pools
  const lamps = [0, 7.8, 15.6, 21].map((x) => {
    const [bx, by] = P(x, 8, 0);
    const [hx, hy] = P(x, 8, 5.2);
    const [px, py] = P(x, 8, 0);
    return { pole: `M${bx.toFixed(1)} ${by.toFixed(1)}L${hx.toFixed(1)} ${hy.toFixed(1)}`, head: [hx, hy] as Pt, pool: { cx: px, cy: py, rx: 6.4 * S * C, ry: 6.4 * S * 0.5 } };
  });

  // Small lit glass agency on the quay
  const ax0 = 18;
  const ax1 = 22;
  const ay0 = 1;
  const ay1 = 5.5;
  const agencyFaces = [
    ...box(ax0, ax1, ay0, ay1, 0, 3.2, "#1d2a33", "#2b3a44", "#22303a"),
    ...box(ax0 - 0.3, ax1 + 0.3, ay0 - 0.3, ay1 + 0.3, 3.2, 3.45, "#e9eef2", "#c7d0d7", "#aab5bd"),
  ];
  let windows = "";
  for (let i = 0; i < 4; i++) {
    const wx0 = ax0 + 0.25 + i * 0.95;
    windows += `M${quad([[wx0, ay1, 0.3], [wx0 + 0.75, ay1, 0.3], [wx0 + 0.75, ay1, 2.7], [wx0, ay1, 2.7]]).replaceAll(" ", "L")}Z`;
  }
  for (let i = 0; i < 4; i++) {
    const wy0 = ay0 + 0.3 + i * 1.05;
    windows += `M${quad([[ax1, wy0, 0.3], [ax1, wy0 + 0.8, 0.3], [ax1, wy0 + 0.8, 2.7], [ax1, wy0, 2.7]]).replaceAll(" ", "L")}Z`;
  }

  return {
    stars,
    coast,
    coastLights,
    reflections,
    quay,
    asphalt,
    markings,
    lamps,
    agency: { faces: agencyFaces, windows, sign: P((ax0 + ax1) / 2, ay1, 3.75) },
    cars: FLEET.map(carShape),
  };
}
