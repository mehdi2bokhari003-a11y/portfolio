"use client";
/**
 * The 3D model of a car, with <model-viewer> (@google/model-viewer).
 * This file is only ever loaded through next/dynamic (ssr: false) when a 3D sheet opens,
 * so three.js / model-viewer never weigh on the page load.
 *
 * Orbit controls, slow auto-rotate, limited zoom, ground shadow, neutral studio light,
 * progress bar, poster image, AR on compatible phones. The swatches re-colour the body paint
 * material (found by the rule in fleet.ts) through model-viewer's materials API.
 */
import "@google/model-viewer";
import { useEffect, useRef, useState } from "react";
import type { Model3D } from "@/lib/demos/straitdrive/fleet";
import { SWATCHES, type SwatchId } from "./swatches";

type RGBA = [number, number, number, number];
type Material = { name: string; pbrMetallicRoughness: { baseColorFactor: RGBA; setBaseColorFactor: (c: RGBA | string) => void } };
type ModelViewerElement = HTMLElement & { model?: { materials: Material[] } };

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

/** Body paint materials of a loaded model, by the rule of fleet.ts. */
export function paintMaterials(materials: Material[], rule: Model3D["paint"]): Material[] {
  if (!rule) return [];
  return materials.filter((m) => ("exact" in rule ? m.name === rule.exact : m.name.includes(rule.contains)));
}

type Props = {
  model: Model3D;
  alt: string;
  swatch: SwatchId;
  /** Called once loaded: can the paint be re-coloured? */
  onPaintable: (paintable: boolean) => void;
  labels: { loading: string; error: string; ar: string };
};

export default function Viewer3D({ model, alt, swatch, onPaintable, labels }: Props) {
  const ref = useRef<ModelViewerElement>(null);
  const paint = useRef<{ mat: Material; origin: RGBA }[]>([]);
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onProgress = (e: Event) => setProgress((e as CustomEvent<{ totalProgress: number }>).detail.totalProgress);
    const onLoad = () => {
      const mats = el.model?.materials ?? [];
      paint.current = paintMaterials(mats, model.paint).map((mat) => ({ mat, origin: [...mat.pbrMetallicRoughness.baseColorFactor] as RGBA }));
      setLoaded(true);
      onPaintable(paint.current.length > 0);
    };
    const onError = () => setFailed(true);
    el.addEventListener("progress", onProgress);
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    return () => {
      el.removeEventListener("progress", onProgress);
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
    };
  }, [model, onPaintable]);

  useEffect(() => {
    if (!loaded) return;
    const hex = SWATCHES.find((s) => s.id === swatch)?.hex;
    for (const { mat, origin } of paint.current) mat.pbrMetallicRoughness.setBaseColorFactor(hex ?? origin);
  }, [swatch, loaded]);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[radial-gradient(70%_60%_at_50%_45%,#ffffff_0%,#f3e6d8_100%)] md:aspect-[16/9]">
      <model-viewer
        ref={ref}
        src={model.src}
        poster={model.poster}
        alt={alt}
        camera-controls=""
        touch-action="pan-y"
        auto-rotate=""
        auto-rotate-delay="1500"
        rotation-per-second="12deg"
        camera-orbit="35deg 75deg 80%"
        field-of-view="22deg"
        min-camera-orbit="auto 20deg auto"
        max-camera-orbit="auto 88deg auto"
        min-field-of-view="12deg"
        max-field-of-view="34deg"
        interpolation-decay="120"
        shadow-intensity="1"
        shadow-softness="0.8"
        environment-image="neutral"
        exposure="1"
        tone-mapping="neutral"
        ar=""
        ar-modes="webxr scene-viewer quick-look"
        style={{ width: "100%", height: "100%", background: "transparent", "--poster-color": "transparent" } as React.CSSProperties}
      >
        <div slot="progress-bar" className={`absolute inset-x-8 bottom-6 ${progress >= 1 ? "hidden" : ""}`}>
          <p className="m-0 mb-2 text-center text-sm font-semibold text-sd-mute" aria-live="polite">
            {labels.loading} {Math.round(progress * 100)} %
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-sd-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={labels.loading}>
            <div className="h-full rounded-full bg-sd-accent transition-[width]" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <button slot="ar-button" type="button" className="absolute right-4 bottom-4 min-h-11 rounded-full bg-sd-ink px-4 text-sm font-semibold text-white">
          {labels.ar}
        </button>
      </model-viewer>
      {failed && <p className="absolute inset-x-4 top-4 m-0 rounded-xl bg-white p-3 text-sm text-sd-ink">{labels.error}</p>}
    </div>
  );
}
