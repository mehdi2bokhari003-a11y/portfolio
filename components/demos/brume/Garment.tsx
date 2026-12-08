/**
 * Illustrated garment (SVG, viewBox 200 × 240), translated from the validated Garment mock-up:
 * shadows, folds, drawstrings, ribbing, metal hanger; recoloured with `color`.
 * view="back": hood seen from behind (no pocket, no strings), jacket yoke, trouser back pockets.
 * Gradient / filter ids are unique per instance (many garments on one page).
 *
 * GarmentVisual: same props + a product/colour; shows the real cut-out photo
 * public/demos/brume/products/<slug>-<colour>.webp|png when every colour of the product has
 * one (see photoSet), the SVG otherwise.
 */
import Image from "next/image";
import { useId } from "react";
import { type ColorId, type Kind, productBySlug } from "@/lib/demos/brume/catalog";
import { PHOTOS } from "@/lib/demos/brume/photos.generated";

type Props = { kind: Kind; color: string; hanger?: boolean; label: string; view?: "front" | "back"; zip?: boolean; className?: string };

const HOODIE_BODY =
  "M66 52 Q100 66 134 52 L160 62 Q170 66 172 80 L186 158 Q187 166 179 168 L168 170 Q161 170 160 162 L148 104 L150 222 Q150 230 142 230 L58 230 Q50 230 50 222 L52 104 L40 162 Q39 170 32 170 L21 168 Q13 166 14 158 L28 80 Q30 66 40 62 Z";
const TEE_BODY =
  "M76 44 Q100 58 124 44 L158 58 Q166 62 170 72 L184 106 Q186 112 180 115 L158 124 Q152 126 150 120 L146 108 L148 222 Q148 228 141 228 L59 228 Q52 228 52 222 L54 108 L50 120 Q48 126 42 124 L20 115 Q14 112 16 106 L30 72 Q34 62 42 58 Z";
const JACKET_BODY =
  "M72 44 L100 58 L128 44 L160 60 Q170 66 172 80 L184 160 Q185 168 177 169 L166 170 Q159 170 158 162 L148 104 L148 222 Q148 228 141 228 L59 228 Q52 228 52 222 L52 104 L42 162 Q41 170 34 170 L23 169 Q15 168 16 160 L28 80 Q30 66 40 60 Z";
const PANTS_BODY = "M58 58 H142 L148 214 Q149 222 141 224 L112 226 Q106 226 105 220 L100 110 L95 220 Q94 226 88 226 L59 224 Q51 222 52 214 Z";
const BEANIE_BODY = "M56 180 Q54 96 100 96 Q146 96 144 180 Z";

/** Drawstring colour: always light, a touch darker on light garments (as in the mock-up). */
function stringColor(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const lum = Number.isNaN(n) ? 0.5 : (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#E8E8E6" : "#F4F4F2";
}

export function Garment({ kind, color, hanger = true, label, view = "front", zip = false, className = "" }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const light = `brL${id}`;
  const side = `brS${id}`;
  const soft = `brB${id}`;
  const back = view === "back";
  const hangerOp = hanger ? 1 : 0;

  /** Body path drawn three times: colour + side shading + top light. */
  const body = (d: string) => (
    <>
      <path d={d} fill={color} stroke="rgba(0,0,0,.14)" strokeWidth="1" />
      <path d={d} fill={`url(#${side})`} />
      <path d={d} fill={`url(#${light})`} />
    </>
  );

  return (
    <svg viewBox="0 0 200 240" width="100%" role="img" aria-label={label} className={`block h-auto ${className}`}>
      <defs>
        <linearGradient id={light} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id={side} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".2" />
          <stop offset=".22" stopColor="#000" stopOpacity="0" />
          <stop offset=".72" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".26" />
        </linearGradient>
        <filter id={soft} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {kind === "hoodie" && (
        <>
          <path d="M100 32 V20 a7 7 0 1 0 -7 -7" fill="none" stroke="#9C9C9C" strokeWidth="2.4" strokeLinecap="round" opacity={hangerOp} />
          {/* Hood: same colour and shading as the body, only a light shadow (not a separate darker piece) */}
          <path d="M66 50 Q100 16 134 50 L128 66 Q100 52 72 66 Z" fill={color} stroke="rgba(0,0,0,.12)" strokeWidth="1" />
          <path d="M66 50 Q100 16 134 50 L128 66 Q100 52 72 66 Z" fill={`url(#${side})`} />
          <path d="M66 50 Q100 16 134 50 L128 66 Q100 52 72 66 Z" fill="#000" opacity=".06" />
          {body(HOODIE_BODY)}
          <g filter={`url(#${soft})`} fill="none" strokeLinecap="round">
            <path d="M70 112 Q78 152 72 200" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
            <path d="M131 110 Q124 150 129 198" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
            <path d="M38 96 Q34 124 28 152" stroke="#000" strokeOpacity=".16" strokeWidth="5" />
            <path d="M164 98 Q168 126 174 152" stroke="#000" strokeOpacity=".16" strokeWidth="5" />
            <path d="M88 120 Q100 128 114 120" stroke="#fff" strokeOpacity=".18" strokeWidth="5" />
          </g>
          {back ? (
            <>
              {/* Hood seen from behind: a closed rounded shape over the shoulders, centre seam */}
              <path d="M68 52 Q100 26 132 52 Q136 86 100 100 Q64 86 68 52 Z" fill={color} />
              <path d="M68 52 Q100 26 132 52 Q136 86 100 100 Q64 86 68 52 Z" fill="#000" opacity=".05" />
              <path d="M68 52 Q100 26 132 52 Q136 86 100 100 Q64 86 68 52" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="2" />
              <path d="M100 32 Q102 66 100 98" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="1.6" />
            </>
          ) : (
            <>
              <path d="M74 54 Q100 76 126 54 Q119 90 100 93 Q81 90 74 54 Z" fill={color} />
              <path d="M74 54 Q100 76 126 54 Q119 90 100 93 Q81 90 74 54 Z" fill="#000" opacity=".24" />
              <path d="M74 54 Q81 90 100 93 Q119 90 126 54" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="2.5" />
              <path d="M92 90 Q90 106 93 124 M108 90 Q110 106 107 122" fill="none" stroke={stringColor(color)} strokeWidth="2.2" strokeLinecap="round" />
              <path d="M92 122 v7 M107 120 v7" stroke="#7A7A7A" strokeWidth="3" strokeLinecap="round" />
              <path d="M66 168 Q100 164 134 168 L140 204 Q100 208 60 204 Z" fill="#000" opacity=".06" />
              <path d="M66 168 Q100 164 134 168 M66 168 L60 204 M134 168 L140 204" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="1.4" />
              {zip && (
                <>
                  <path d="M100 93 V228" stroke="#000" strokeOpacity=".38" strokeWidth="2" />
                  <path d="M101.5 93 V228" stroke="#fff" strokeOpacity=".25" strokeWidth="1" strokeDasharray="2 3" />
                  <path d="M100 168 v38" stroke={color} strokeWidth="3" />
                </>
              )}
            </>
          )}
          <path d="M53 222 H147" stroke="#000" strokeOpacity=".12" strokeWidth="13" strokeDasharray="1 3" />
          <path d="M18 160 L36 164 M182 160 L164 164" stroke="#000" strokeOpacity=".14" strokeWidth="9" strokeDasharray="1 2.5" />
        </>
      )}

      {kind === "tshirt" && (
        <>
          <path d="M100 40 V24 a7 7 0 1 0 -7 -7" fill="none" stroke="#9C9C9C" strokeWidth="2.4" strokeLinecap="round" opacity={hangerOp} />
          {body(TEE_BODY)}
          <g filter={`url(#${soft})`} fill="none" strokeLinecap="round">
            <path d="M72 116 Q80 160 74 210" stroke="#000" strokeOpacity=".12" strokeWidth="6" />
            <path d="M128 116 Q121 160 127 210" stroke="#000" strokeOpacity=".12" strokeWidth="6" />
          </g>
          {back ? (
            <path d="M76 44 Q100 52 124 44" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="3" />
          ) : (
            <>
              <path d="M76 44 Q100 58 124 44 Q100 66 76 44 Z" fill="#000" opacity=".2" />
              <path d="M76 44 Q100 66 124 44" fill="none" stroke="#000" strokeOpacity=".18" strokeWidth="3" />
            </>
          )}
        </>
      )}

      {kind === "veste" && (
        <>
          <path d="M100 38 V24 a7 7 0 1 0 -7 -7" fill="none" stroke="#9C9C9C" strokeWidth="2.4" strokeLinecap="round" opacity={hangerOp} />
          {body(JACKET_BODY)}
          <g filter={`url(#${soft})`} fill="none" strokeLinecap="round">
            <path d="M70 112 Q78 152 72 206" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
            <path d="M131 112 Q124 152 129 206" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
          </g>
          {back ? (
            <>
              <path d="M72 44 Q100 52 128 44 L128 50 Q100 58 72 50 Z" fill="#000" opacity=".22" />
              <path d="M40 80 Q100 92 160 80" fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="1.8" />
            </>
          ) : (
            <>
              <path d="M72 44 L86 36 L100 58 L114 36 L128 44 L118 76 L100 58 L82 76 Z" fill="#000" opacity=".2" />
              <path d="M100 58 V228" stroke="#000" strokeOpacity=".38" strokeWidth="2" />
              <path d="M100 58 V228" stroke="#fff" strokeOpacity=".25" strokeWidth="1" strokeDasharray="2 3" transform="translate(1.5 0)" />
              <path d="M64 164 L88 160 M136 164 L112 160" stroke="#000" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
          <path d="M53 220 H147" stroke="#000" strokeOpacity=".14" strokeWidth="12" />
        </>
      )}

      {kind === "pantalon" && (
        <>
          <path d="M100 46 V24 a7 7 0 1 0 -7 -7 M62 46 H138" fill="none" stroke="#9C9C9C" strokeWidth="2.4" strokeLinecap="round" opacity={hangerOp} />
          {body(PANTS_BODY)}
          <path d="M58 46 H142 V60 H58 Z" fill={color} />
          <path d="M58 46 H142 V60 H58 Z" fill="#000" opacity=".16" />
          <path d="M60 53 H140" stroke="#000" strokeOpacity=".12" strokeWidth="12" strokeDasharray="1 3" />
          {back ? (
            <path d="M66 74 H90 V96 Q78 100 66 96 Z M110 74 H134 V96 Q122 100 110 96 Z" fill="#000" fillOpacity=".08" stroke="#000" strokeOpacity=".18" strokeWidth="1.2" />
          ) : (
            <path d="M95 60 Q92 74 96 86 M105 60 Q108 74 104 86" fill="none" stroke={stringColor(color)} strokeWidth="2.2" strokeLinecap="round" />
          )}
          <g filter={`url(#${soft})`} fill="none" strokeLinecap="round">
            <path d="M74 80 Q70 150 72 214" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
            <path d="M126 80 Q130 150 128 214" stroke="#000" strokeOpacity=".14" strokeWidth="6" />
            <path d="M98 66 L99 110" stroke="#000" strokeOpacity=".16" strokeWidth="4" />
          </g>
          <path d="M53 212 Q70 218 94 214 M106 214 Q130 218 147 212" fill="none" stroke="#000" strokeOpacity=".16" strokeWidth="7" strokeDasharray="1 2.5" />
        </>
      )}

      {kind === "bonnet" && (
        <>
          <path d="M100 96 V24 a7 7 0 1 0 -7 -7" fill="none" stroke="#9C9C9C" strokeWidth="2" strokeLinecap="round" opacity={hangerOp} />
          {body(BEANIE_BODY)}
          <path d="M70 108 V176 M84 100 V176 M100 97 V176 M116 100 V176 M130 108 V176" stroke="#000" strokeOpacity=".08" strokeWidth="3" />
          <path d="M50 168 H150 V206 Q100 214 50 206 Z" fill={color} />
          <path d="M50 168 H150 V206 Q100 214 50 206 Z" fill="#000" opacity=".14" />
          <path d="M52 188 H148" stroke="#000" strokeOpacity=".1" strokeWidth="34" strokeDasharray="1 3" />
        </>
      )}
    </svg>
  );
}

/** Real photo when public/demos/brume/products/<slug>-<colour>.(webp|png) exists, SVG garment otherwise. */
const photoFile = (slug: string, colorId: string) => PHOTOS.find((f) => f === `${slug}-${colorId}.webp`) ?? PHOTOS.find((f) => f === `${slug}-${colorId}.png`);

/**
 * A product shows photos only if every one of its colours has one: otherwise switching
 * colour would jump between a photo and a drawing. Front view only (the back stays SVG).
 */
export function photoSet(slug: string) {
  const p = productBySlug(slug);
  return !!p && p.colors.every((c) => photoFile(slug, c));
}

export function GarmentVisual(props: Props & { slug: string; colorId: ColorId; sizes?: string; priority?: boolean }) {
  const { slug, colorId, sizes = "(min-width: 768px) 30vw, 60vw", priority, ...svg } = props;
  const file = svg.view !== "back" && photoSet(slug) ? photoFile(slug, colorId) : undefined;
  if (file)
    return (
      <span className={`relative block aspect-[200/240] w-full ${svg.className ?? ""}`}>
        {/* Same metal hook as the drawings, behind the photo (its end disappears in the collar) */}
        {(svg.hanger ?? true) && (
          <svg viewBox="0 0 200 240" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d="M100 56 V24 a7 7 0 1 0 -7 -7" fill="none" stroke="#9C9C9C" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        )}
        <Image src={`/demos/brume/products/${file}`} alt={svg.label} fill sizes={sizes} priority={priority} className="object-contain" />
      </span>
    );
  return <Garment {...svg} />;
}
