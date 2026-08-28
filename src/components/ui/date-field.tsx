"use client";

/* Pemilih tanggal custom.
   - Kalender terbuka saat field diklik di mana saja, bukan hanya di ikonnya.
   - Tanggal yang sudah lewat tidak bisa dipilih.
   - Panel dirender lewat portal ke body supaya tidak terpotong parent
     yang punya overflow hidden.
   - Bisa dijalankan penuh dari keyboard. */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useToday } from "@/lib/clock";
import { Portal } from "@/components/ui/portal";
import { useHoldOverlayLock } from "@/components/providers/overlay-lock";
import { cn } from "@/lib/cn";
import {
  addDays,
  DAY_LABEL,
  DAY_ORDER,
  formatLongDate,
  fromISODate,
  toISODate,
} from "@/lib/time";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

interface Props {
  label: string;
  value: string;
  onChange: (iso: string) => void;
  /** Tanggal paling awal yang boleh dipilih. Default: hari ini. */
  minISO?: string;
  maxISO?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  /** Hari yang tidak dibuka, contoh hari libur. */
  isDisabled?: (iso: string) => boolean;
}

export function DateField({
  label,
  value,
  onChange,
  minISO,
  maxISO,
  error,
  hint,
  required,
  isDisabled,
}: Props) {
  const baseId = useId();
  const errId = `${baseId}-err`;
  const hintId = `${baseId}-hint`;

  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<DOMRect | null>(null);
  /* Tanggal hari ini dibaca dari jam sistem lewat useToday(), bukan disimpan
     sebagai state yang diperbarui dari dalam useEffect. Nilainya tetap benar
     setelah tab ditinggal lama lalu dibuka lagi. */
  const today = useToday();
  const [cursor, setCursor] = useState(value);
  const [view, setView] = useState(() => fromISODate(value || toISODate(new Date())));

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useHoldOverlayLock(open);

  const min = minISO ?? today;

  const measure = useCallback(() => {
    const el = triggerRef.current;
    if (el) setRect(el.getBoundingClientRect());
  }, []);

  const openPanel = useCallback(() => {
    measure();
    const start = value || (min > today ? min : today);
    setCursor(start);
    setView(fromISODate(start));
    setOpen(true);
  }, [measure, value, min, today]);

  const closePanel = useCallback((focus = true) => {
    setOpen(false);
    if (focus) triggerRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    measure();
    const onMove = () => measure();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open) gridRef.current?.focus();
  }, [open]);

  const dayDisabled = useCallback(
    (iso: string) => {
      if (iso < min) return true;
      if (maxISO && iso > maxISO) return true;
      return isDisabled ? isDisabled(iso) : false;
    },
    [min, maxISO, isDisabled]
  );

  const moveCursor = (days: number) => {
    const next = addDays(cursor, days);
    if (maxISO && next > maxISO) return;
    if (next < min) return;
    setCursor(next);
    setView(fromISODate(next));
  };

  const onGridKey = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        closePanel();
        return;
      case "ArrowLeft":
        e.preventDefault();
        moveCursor(-1);
        return;
      case "ArrowRight":
        e.preventDefault();
        moveCursor(1);
        return;
      case "ArrowUp":
        e.preventDefault();
        moveCursor(-7);
        return;
      case "ArrowDown":
        e.preventDefault();
        moveCursor(7);
        return;
      case "PageUp":
        e.preventDefault();
        moveCursor(-28);
        return;
      case "PageDown":
        e.preventDefault();
        moveCursor(28);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!dayDisabled(cursor)) {
          onChange(cursor);
          closePanel();
        }
        return;
    }
  };

  /* Susunan kotak kalender, mulai Senin. */
  const year = view.getFullYear();
  const month = view.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Senin = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toISODate(new Date(year, month, i + 1))
    ),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const canPrev = toISODate(new Date(year, month, 1)) > min;
  const canNext = !maxISO || toISODate(new Date(year, month + 1, 1)) <= maxISO;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={baseId}
        className="text-xs font-medium tracking-wide text-ink-muted uppercase"
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>

      <button
        id={baseId}
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={cn(error ? errId : "", hint ? hintId : "").trim() || undefined}
        onClick={() => (open ? closePanel() : openPanel())}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 border bg-surface px-4 py-3 text-left text-[0.95rem] transition-colors",
          error ? "border-status-full" : "border-rule-strong hover:border-ink"
        )}
      >
        <span className={cn(!value && "text-ink-faint")}>
          {value ? formatLongDate(value) : "Pilih tanggal"}
        </span>
        <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden="true" fill="none">
          <rect x="2" y="3.5" width="12" height="10.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M2 6.5h12M5.5 2v3M10.5 2v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </button>

      {hint && !error && (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className="text-xs text-status-full">
          {error}
        </p>
      )}

      {open && rect && (
        <Portal>
          <div
            ref={panelRef}
            role="dialog"
            aria-label={`Kalender ${label}`}
            className="fixed z-(--z-overlay) w-[19.5rem] border border-ink bg-surface p-4 shadow-xl"
            style={{
              left: Math.min(Math.max(8, rect.left), window.innerWidth - 320),
              top:
                rect.bottom + 340 > window.innerHeight && rect.top > 350
                  ? rect.top - 344
                  : rect.bottom + 4,
            }}
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={!canPrev}
                onClick={() => setView(new Date(year, month - 1, 1))}
                aria-label="Bulan sebelumnya"
                className="cursor-pointer border border-rule-strong p-2 transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                  <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p aria-live="polite" className="text-sm font-medium">
                {MONTHS[month]} {year}
              </p>
              <button
                type="button"
                disabled={!canNext}
                onClick={() => setView(new Date(year, month + 1, 1))}
                aria-label="Bulan berikutnya"
                className="cursor-pointer border border-rule-strong p-2 transition-colors hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                  <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1" aria-hidden="true">
              {DAY_ORDER.map((d) => (
                <span
                  key={d}
                  className="text-center text-[0.65rem] font-medium tracking-wide text-ink-muted uppercase"
                >
                  {DAY_LABEL[d].slice(0, 2)}
                </span>
              ))}
            </div>

            <div
              ref={gridRef}
              role="grid"
              tabIndex={0}
              onKeyDown={onGridKey}
              aria-label="Pilih tanggal dengan tombol panah, lalu tekan Enter"
              className="mt-1 grid grid-cols-7 gap-1 outline-none"
            >
              {cells.map((iso, i) => {
                if (!iso) return <span key={`e${i}`} />;
                const disabled = dayDisabled(iso);
                const isSelected = iso === value;
                const isCursor = iso === cursor;
                const isToday = iso === today;
                return (
                  <button
                    key={iso}
                    type="button"
                    role="gridcell"
                    tabIndex={-1}
                    aria-selected={isSelected}
                    aria-current={isToday ? "date" : undefined}
                    aria-disabled={disabled}
                    disabled={disabled}
                    onClick={() => {
                      onChange(iso);
                      closePanel();
                    }}
                    className={cn(
                      "relative aspect-square cursor-pointer text-sm transition-colors",
                      disabled && "cursor-not-allowed text-ink-faint/45 line-through",
                      !disabled && !isSelected && "hover:bg-accent-soft",
                      isCursor && !isSelected && "ring-1 ring-accent-ink ring-inset",
                      isSelected && "bg-accent text-ink-inverse"
                    )}
                  >
                    {Number(iso.slice(8))}
                    {isToday && !isSelected && (
                      <span className="absolute inset-x-1/2 bottom-1 size-1 -translate-x-1/2 rounded-full bg-accent-ink" />
                    )}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 border-t border-rule pt-3 text-xs text-ink-muted">
              Tanggal yang sudah lewat tidak bisa dipilih.
            </p>
          </div>
        </Portal>
      )}
    </div>
  );
}
