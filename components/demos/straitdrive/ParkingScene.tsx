"use client";
/**
 * Night parking SVG (built once from the seeded scene, identical on server and client).
 * Each car is a focusable button (roving tabindex: one tab stop for the whole parking).
 * Highlighted car: headlight beam on the ground, bright lights, green outline.
 * Cars that don't match the filters fade out.
 */
import { memo, useMemo } from "react";
import { FLEET, STATUS_COLOR } from "@/lib/demos/straitdrive/fleet";
import { buildScene, VIEW_H, VIEW_W } from "@/lib/demos/straitdrive/scene";

type Props = {
  label: string;
  carsLabel: string;
  carLabel: (slug: string) => string;
  highlighted: string | null;
  active: string;
  dimmed: Set<string>;
  register: (slug: string, el: SVGPolygonElement | null) => void;
  onPoint: (slug: string) => void;
  onLeave: () => void;
  onTap: (slug: string) => void;
  onFocusCar: (slug: string) => void;
  onKey: (slug: string, e: React.KeyboardEvent) => void;
  onBlurOut: (to: EventTarget | null) => void;
  className?: string;
  style?: React.CSSProperties;
};

/** The static part of the scene (sky, sea, lot, lamps, agency): never re-rendered. */
const Backdrop = memo(function Backdrop() {
  const s = useMemo(() => buildScene(), []);
  return (
    <>
      <defs>
        <linearGradient id="sd-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#03090d" />
          <stop offset=".55" stopColor="#0a2430" />
          <stop offset="1" stopColor="#1a3d47" />
        </linearGradient>
        <linearGradient id="sd-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c2c38" />
          <stop offset="1" stopColor="#04121a" />
        </linearGradient>
        <radialGradient id="sd-pool">
          <stop offset="0" stopColor="#ffc46b" stopOpacity=".34" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sd-halo">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity=".9" />
          <stop offset=".35" stopColor="#ffc46b" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sd-slot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc46b" stopOpacity=".16" />
          <stop offset="1" stopColor="#ffc46b" stopOpacity=".04" />
        </linearGradient>
        <radialGradient id="sd-beam" cx=".5" cy="0" r="1">
          <stop offset="0" stopColor="#fff6d8" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={VIEW_W} height={VIEW_H} fill="url(#sd-sky)" />
      {s.stars.map((st, i) => (
        <circle key={i} cx={st.cx} cy={st.cy} r={st.r} fill="#fff" opacity={st.o} />
      ))}
      <rect y="240" width={VIEW_W} height={VIEW_H - 240} fill="url(#sd-sea)" />
      <path d={s.coast} fill="#071a22" />
      <path d={s.coastLights} fill="#ffd59a" opacity=".7" />
      {s.reflections.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#ffc46b" opacity={r.o} />
      ))}
      <polygon points={s.quay} fill="#2c353b" />
      <polygon points={s.asphalt} fill="#1b2228" />
      {s.lamps.map((l, i) => (
        <ellipse key={i} cx={l.pool.cx} cy={l.pool.cy} rx={l.pool.rx} ry={l.pool.ry} fill="url(#sd-pool)" />
      ))}
      <path d={s.markings} stroke="#d9dee2" strokeOpacity=".55" strokeWidth="1.6" fill="none" />
      {s.agency.faces.map((f, i) => (
        <polygon key={i} points={f.points} fill={f.fill} />
      ))}
      <path d={s.agency.windows} fill="#ffe3a8" opacity=".85" />
      <text x={s.agency.sign[0]} y={s.agency.sign[1]} textAnchor="middle" fill="#3ddc84" fontSize="15" fontWeight="700" fontFamily="var(--font-sd-display)" letterSpacing="1">
        STRAITDRIVE
      </text>
    </>
  );
});

/** Street lamps (drawn between the two rows of cars, for the right depth order). */
const Lamps = memo(function Lamps() {
  const s = useMemo(() => buildScene(), []);
  return (
    <g aria-hidden="true">
      {s.lamps.map((l, i) => (
        <g key={i}>
          <path d={l.pole} stroke="#0b1116" strokeWidth="4" />
          <circle cx={l.head[0]} cy={l.head[1]} r="34" fill="url(#sd-halo)" />
          <circle cx={l.head[0]} cy={l.head[1]} r="4" fill="#fff3d6" />
        </g>
      ))}
    </g>
  );
});

export function ParkingScene({ label, carsLabel, carLabel, highlighted, active, dimmed, register, onPoint, onLeave, onTap, onFocusCar, onKey, onBlurOut, className = "", style }: Props) {
  const scene = useMemo(() => buildScene(), []);
  const rowA = scene.cars.filter((c) => c.row === "A");
  const rowB = scene.cars.filter((c) => c.row === "B");

  const car = (c: (typeof scene.cars)[number]) => {
    const lit = highlighted === c.slug;
    const data = FLEET.find((f) => f.slug === c.slug)!;
    return (
      <g key={c.slug} className="sd-car-g" opacity={dimmed.has(c.slug) ? 0.22 : 1}>
        {c.absent && <polygon points={c.outline} fill="none" stroke="#8a99a8" strokeOpacity=".6" strokeWidth="1.5" strokeDasharray="6 5" />}
        {lit && !c.absent && <polygon points={c.beam.points} fill={c.beam.fill} />}
        {c.faces.map((f, i) => (
          <polygon key={i} points={f.points} fill={f.fill} />
        ))}
        {c.lights.map((f, i) => (
          <polygon key={i} points={f.points} fill={f.fill} opacity={lit ? 1 : 0.55} />
        ))}
        {c.cone.map((f, i) => (
          <polygon key={i} points={f.points} fill={f.fill} />
        ))}
        {lit && <polygon points={c.outline} fill="none" stroke={c.absent ? STATUS_COLOR[data.status] : "#3ddc84"} strokeWidth="2.5" strokeLinejoin="round" />}
        <polygon
          ref={(el) => register(c.slug, el)}
          points={c.outline}
          className="sd-car cursor-pointer"
          fill="transparent"
          role="button"
          tabIndex={c.slug === active ? 0 : -1}
          aria-label={carLabel(c.slug)}
          onPointerOver={(e) => e.pointerType === "mouse" && onPoint(c.slug)}
          onClick={() => onTap(c.slug)}
          onFocus={() => onFocusCar(c.slug)}
          onKeyDown={(e) => onKey(c.slug, e)}
          onBlur={(e) => {
            if (!(e.relatedTarget instanceof Element && e.relatedTarget.classList.contains("sd-car"))) onBlurOut(e.relatedTarget);
          }}
        />
      </g>
    );
  };

  return (
    // xMidYMax slice: when the box is wider or shorter than the scene, the sky is cut, never the parking
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMax slice" role="group" aria-label={label} className={`sd-scene ${className}`} style={style}>
      <Backdrop />
      {/* Ground layer of every slot (light pool or grey), before any car */}
      {scene.cars.map((c) => (
        <polygon key={c.slug} points={c.pool.points} fill={c.pool.fill} opacity={(c.pool.opacity ?? 1) * (dimmed.has(c.slug) ? 0.35 : 1)} className="sd-car-g" />
      ))}
      <g role="group" aria-label={carsLabel} onPointerLeave={onLeave}>
        {rowA.map(car)}
        <Lamps />
        {rowB.map(car)}
      </g>
    </svg>
  );
}
