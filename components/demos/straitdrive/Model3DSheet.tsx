"use client";
/**
 * "View in 3D" sheet: the model (loaded only now, never with the page), colour swatches when the
 * body paint can be found, the credit of the model (as in models/CREDITS.txt) and "Book".
 */
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { Car } from "@/lib/demos/straitdrive/fleet";
import { formatDH } from "@/lib/demos/straitdrive/pricing";
import { Dialog } from "./Dialog";
import { useI18n } from "./I18n";
import { SWATCHES, type SwatchId } from "./swatches";

const Viewer3D = dynamic(() => import("./Viewer3D"), {
  ssr: false,
  loading: () => <div className="aspect-[4/3] w-full rounded-3xl bg-sd-sand md:aspect-[16/9]" />,
});

export function ModelCredit({ car, className = "" }: { car: Car; className?: string }) {
  const { t } = useI18n();
  const m = car.model3d;
  if (!m) return null;
  const link = "underline underline-offset-2 hover:text-sd-accent-ink";
  return (
    <p className={`m-0 text-xs leading-relaxed text-sd-mute ${className}`}>
      {t.model3d.credit} : &quot;{m.title}&quot; {t.model3d.by}{" "}
      <a className={link} href={m.sourceUrl} target="_blank" rel="noopener noreferrer">
        {m.author}
      </a>{" "}
      — {t.model3d.license} :{" "}
      <a className={link} href={m.licenseUrl} target="_blank" rel="noopener noreferrer">
        {m.license}
      </a>{" "}
      — {m.note}
    </p>
  );
}

type Props = { car: Car | null; onClose: () => void; onBook: (car: Car) => void };

export function Model3DSheet({ car, onClose, onBook }: Props) {
  const { t } = useI18n();
  const [swatch, setSwatch] = useState<SwatchId>("origin");
  const [paintable, setPaintable] = useState<boolean | null>(null);
  const onPaintable = useCallback((p: boolean) => setPaintable(p), []);
  const close = () => {
    onClose();
    setSwatch("origin");
    setPaintable(null);
  };
  const m = car?.model3d;

  return (
    <Dialog open={!!m} onClose={close} labelledBy="sd-3d-title" closeLabel={t.model3d.close}>
      {car && m && (
        <>
          <p className="m-0 text-[13px] font-semibold tracking-[.12em] text-sd-accent-ink uppercase">{t.category[car.category]}</p>
          <h2 id="sd-3d-title" className="m-0 mt-1 font-sd-display text-3xl font-bold tracking-tight md:text-4xl">
            {t.model3d.title(car.model)}
          </h2>
          <p className="mt-1 mb-4 text-sd-mute">
            <b className="font-sd-display text-xl text-sd-ink">{formatDH(car.price, t.locale)}</b> {t.perDay}
          </p>
          <Viewer3D key={car.slug} model={m} alt={car.model} swatch={swatch} onPaintable={onPaintable} labels={{ loading: t.model3d.loading, error: t.model3d.error, ar: t.model3d.ar }} />
          <p className="mt-3 mb-0 text-sm text-sd-mute">{t.model3d.hint}</p>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            {m.paint && paintable !== false ? (
              <fieldset className="m-0 border-0 p-0" disabled={!paintable}>
                <legend className="text-sm font-semibold text-sd-mute">{t.model3d.colors}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SWATCHES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSwatch(s.id)}
                      aria-pressed={swatch === s.id}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 bg-white pr-3.5 pl-1.5 text-sm font-medium disabled:opacity-50 ${swatch === s.id ? "border-sd-accent" : "border-sd-line"}`}
                    >
                      <span
                        aria-hidden="true"
                        className="size-7 rounded-full border border-sd-ink/20"
                        style={{ background: s.hex ?? "conic-gradient(#c2507a, #e8b400, #2e7d4f, #1f4e9a, #c2507a)" }}
                      />
                      {t.model3d.color[s.id]}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : (
              <p className="m-0 text-sm text-sd-mute">{t.model3d.noColors}</p>
            )}
            <button type="button" onClick={() => onBook(car)} className="min-h-12 rounded-xl bg-sd-ink px-6 font-semibold text-white">
              {t.model3d.book}
            </button>
          </div>
          <ModelCredit car={car} className="mt-6 border-t border-sd-line pt-4" />
        </>
      )}
    </Dialog>
  );
}
