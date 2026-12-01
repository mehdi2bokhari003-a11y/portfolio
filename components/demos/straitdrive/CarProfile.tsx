"use client";
/**
 * Side view of a car (SVG, no brand): silhouette by category, repainted live with the chosen
 * colour (CSS fill transition). The wheels spin once each time the colour changes.
 */
import type { Category } from "@/lib/demos/straitdrive/fleet";

type Shape = { tail: number; nose: number; belt: number; roof: number; roofRear: number; roofFront: number; ws: number; hood: number; bottom: number; r: number; trunk?: number };

const SHAPES: Record<Category, Shape> = {
  city: { tail: 46, nose: 378, belt: 92, roof: 46, roofRear: 74, roofFront: 248, ws: 300, hood: 82, bottom: 120, r: 24 },
  sedan: { tail: 22, nose: 400, belt: 90, roof: 48, roofRear: 128, roofFront: 256, ws: 304, hood: 84, bottom: 120, r: 24, trunk: 84 },
  suv: { tail: 30, nose: 396, belt: 84, roof: 30, roofRear: 52, roofFront: 270, ws: 322, hood: 74, bottom: 114, r: 28 },
  van: { tail: 24, nose: 398, belt: 86, roof: 32, roofRear: 36, roofFront: 288, ws: 348, hood: 80, bottom: 116, r: 25 },
};

function bodyPath(s: Shape) {
  const rear = s.trunk ? `L${s.tail + 6} ${s.trunk}L${s.roofRear - 44} ${s.trunk - 4}L${s.roofRear} ${s.roof}` : `Q${s.tail + 6} ${s.roof + 6} ${s.roofRear} ${s.roof}`;
  return `M${s.tail} ${s.bottom}L${s.tail} ${s.belt}${rear}L${s.roofFront} ${s.roof}Q${s.roofFront + 28} ${s.roof} ${s.ws} ${s.hood - 6}L${s.nose - 26} ${s.hood}Q${s.nose} ${s.hood + 2} ${s.nose} ${s.hood + 22}L${s.nose} ${s.bottom}Z`;
}

function windowPath(s: Shape) {
  const rx = s.trunk ? s.roofRear + 4 : s.roofRear + 12;
  return `M${rx} ${s.roof + 8}L${s.roofFront - 2} ${s.roof + 8}Q${s.roofFront + 22} ${s.roof + 9} ${s.ws - 14} ${s.belt - 6}L${s.trunk ? s.roofRear - 30 : s.tail + 16} ${s.belt - 6}Z`;
}

function Wheel({ x, y, r, spin }: { x: number; y: number; r: number; spin: number }) {
  return (
    <g key={spin} className={spin ? "sd-wheel-spin" : undefined}>
      <circle cx={x} cy={y} r={r} fill="#101417" />
      <circle cx={x} cy={y} r={r * 0.62} fill="#aeb8bf" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line key={a} x1={x} y1={y} x2={x + Math.cos((a * Math.PI) / 180) * r * 0.55} y2={y + Math.sin((a * Math.PI) / 180) * r * 0.55} stroke="#5d6a73" strokeWidth="3" />
      ))}
      <circle cx={x} cy={y} r={r * 0.16} fill="#5d6a73" />
    </g>
  );
}

export function CarProfile({ category, color, spin, label }: { category: Category; color: string; spin: number; label: string }) {
  const s = SHAPES[category];
  const groundY = s.bottom + s.r * 0.55;
  const front = s.nose - 72;
  const rear = s.tail + 74;
  const pillar = (s.roofFront + (s.trunk ? s.roofRear : s.roofRear + 12)) / 2;
  return (
    <svg viewBox="0 0 420 175" role="img" aria-label={label} className="h-auto w-full">
      <defs>
        <linearGradient id="sd-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".45" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".06" />
          <stop offset="1" stopColor="#000" stopOpacity=".28" />
        </linearGradient>
      </defs>
      <ellipse cx="210" cy={groundY + 2} rx="190" ry="9" fill="#000" opacity=".45" />
      <path d={bodyPath(s)} fill={color} style={{ transition: "fill .5s ease" }} />
      <path d={bodyPath(s)} fill="url(#sd-gloss)" />
      <path d={windowPath(s)} fill="#1a2b38" />
      <path d={`M${pillar} ${s.roof + 8}L${pillar - 4} ${s.belt - 6}`} stroke={color} strokeWidth="6" style={{ transition: "stroke .5s ease" }} />
      <path d={`M${s.tail + 8} ${s.belt + 10}h190`} stroke="#000" strokeOpacity=".22" strokeWidth="2" />
      <rect x={s.nose - 20} y={s.hood + 6} width="16" height="8" rx="3" fill="#fff6d8" />
      <rect x={s.tail + 2} y={s.belt + 2} width="10" height="9" rx="2" fill="#e0463a" />
      <Wheel x={rear} y={s.bottom} r={s.r} spin={spin} />
      <Wheel x={front} y={s.bottom} r={s.r} spin={spin} />
    </svg>
  );
}
