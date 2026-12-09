"use client";
/**
 * Modal sheet on <dialog> (booking, 3D model): focus trapped by the browser, Escape closes,
 * page scroll locked, focus given back to the element that opened it.
 * Full screen on phones, a large centred sheet from tablet up.
 */
import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  closeLabel: string;
  children: React.ReactNode;
  wide?: boolean;
};

export function Dialog({ open, onClose, labelledBy, closeLabel, children, wide = true }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      opener.current = document.activeElement;
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open) return;
    document.documentElement.style.overflow = "";
    const el = opener.current;
    opener.current = null;
    if (el instanceof HTMLElement && el.isConnected) el.focus({ preventScroll: true });
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className={`sd-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-sd-cream p-0 text-sd-ink md:m-auto md:h-auto md:max-h-[92dvh] md:rounded-3xl ${wide ? "md:w-[min(1120px,94vw)]" : "md:w-[min(820px,94vw)]"}`}
    >
      <div className="relative px-4 pt-4 pb-10 md:px-8 md:pt-6">
        <button
          type="button"
          onClick={onClose}
          className="sticky top-0 z-10 float-right ml-3 grid size-11 place-items-center rounded-full border border-sd-line bg-white text-xl leading-none text-sd-ink shadow-sm hover:bg-sd-cream"
        >
          <span aria-hidden="true">×</span>
          <span className="sr-only">{closeLabel}</span>
        </button>
        {children}
      </div>
    </dialog>
  );
}
