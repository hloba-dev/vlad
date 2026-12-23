"use client";

import Link from "next/link";
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

type SheetProps = {
  title: string;
  onClose: () => void;
  /** Page with the full history of this section. */
  historyHref?: string;
  children: ReactNode;
};

/** Bottom sheet. Mount it to open, unmount to close. */
export function Sheet({ title, onClose, historyHref, children }: SheetProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  // Rendered into body: a transformed ancestor would break fixed positioning.
  return createPortal(
    <div
      className="fixed inset-0 z-40 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="sheet-backdrop absolute inset-0 touch-none bg-black/50"
      />
      <div className="sheet-panel no-scrollbar relative max-h-[calc(100dvh-env(safe-area-inset-top)-1rem)] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl border-t border-line bg-card px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mx-auto mb-1 h-1 w-10 rounded-full bg-ink/20" />
        <div className="mb-1 grid h-11 grid-cols-[1fr_auto_1fr] items-center">
          <h2 className="col-start-2 text-lg font-bold">{title}</h2>
          {historyHref && (
            <Link
              href={historyHref}
              className="flex h-11 items-center justify-self-end pl-3 text-sm font-semibold text-ink-2 active:opacity-60"
            >
              История
            </Link>
          )}
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
