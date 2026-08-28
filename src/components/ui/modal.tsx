"use client";

import { useEffect, useId, useRef } from "react";
import { Portal } from "@/components/ui/portal";
import { useBodyScrollLock, useHoldOverlayLock } from "@/components/providers/overlay-lock";
import { cn } from "@/lib/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Modal({ open, onClose, title, children, className }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useHoldOverlayLock(open);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnTo.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <Portal>
      <div className="fixed inset-0 z-(--z-overlay) flex items-end justify-center p-0 sm:items-center sm:p-6">
        <button
          type="button"
          aria-label="Tutup"
          onClick={onClose}
          className="absolute inset-0 cursor-default bg-ink/35"
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={cn(
            "relative max-h-[85svh] w-full overflow-y-auto border border-rule bg-surface sm:max-w-lg",
            className
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4">
            <h2 id={titleId} className="text-base font-medium">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="-m-2 cursor-pointer p-2 text-ink-muted transition-colors hover:text-ink"
              aria-label="Tutup"
            >
              <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
                <path
                  d="M5 5l10 10M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          <div className="px-5 py-5">{children}</div>
        </div>
      </div>
    </Portal>
  );
}
