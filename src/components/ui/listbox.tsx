"use client";

/* Dropdown custom. Tidak memakai <select> bawaan.
   Mengikuti pola ARIA listbox:
     - Panah atas/bawah memindah sorotan
     - Home / End ke awal dan akhir
     - Mengetik huruf melompat ke pilihan yang cocok (type-ahead)
     - Enter atau Spasi memilih
     - Escape menutup dan fokus kembali ke tombol pemicu
   Panelnya dirender lewat portal supaya tidak terpotong parent overflow-hidden. */

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Portal } from "@/components/ui/portal";
import { useHoldOverlayLock } from "@/components/providers/overlay-lock";
import { cn } from "@/lib/cn";

export interface Option {
  value: string;
  label: string;
  /** Teks kecil di bawah label. */
  hint?: string;
}

interface Props {
  id?: string;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  emptyText?: string;
}

export function Listbox({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Pilih",
  error,
  hint,
  disabled,
  required,
  emptyText = "Belum ada pilihan.",
}: Props) {
  const reactId = useId();
  const baseId = id ?? reactId;
  const listId = `${baseId}-list`;
  const errId = `${baseId}-err`;
  const hintId = `${baseId}-hint`;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ buffer: "", at: 0 });

  useHoldOverlayLock(open);

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  const measure = useCallback(() => {
    const el = triggerRef.current;
    if (el) setRect(el.getBoundingClientRect());
  }, []);

  const openList = useCallback(() => {
    if (disabled) return;
    measure();
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [disabled, measure, selectedIndex]);

  const closeList = useCallback(
    (focusTrigger = true) => {
      setOpen(false);
      if (focusTrigger) triggerRef.current?.focus();
    },
    []
  );

  const commit = useCallback(
    (index: number) => {
      const opt = options[index];
      if (!opt) return;
      onChange(opt.value);
      closeList();
    },
    [options, onChange, closeList]
  );

  /* Ikut bergerak saat halaman di-scroll atau ukuran layar berubah. */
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

  /* Jaga pilihan yang sedang disorot supaya tetap terlihat. */
  useEffect(() => {
    if (!open || active < 0) return;
    const node = listRef.current?.children[active] as HTMLElement | undefined;
    node?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (listRef.current?.contains(t) || triggerRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const handleKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;

    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " ", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }

    switch (e.key) {
      case "Escape":
        e.preventDefault();
        closeList();
        return;
      case "Tab":
        setOpen(false);
        return;
      case "ArrowDown":
        e.preventDefault();
        setActive((i) => (i >= last ? 0 : i + 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        setActive((i) => (i <= 0 ? last : i - 1));
        return;
      case "Home":
        e.preventDefault();
        setActive(0);
        return;
      case "End":
        e.preventDefault();
        setActive(last);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        commit(active);
        return;
    }

    /* Type-ahead */
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      const t = typeahead.current;
      t.buffer = now - t.at > 700 ? e.key : t.buffer + e.key;
      t.at = now;
      const needle = t.buffer.toLowerCase();
      const from = active + (t.buffer.length === 1 ? 1 : 0);
      const ordered = [
        ...options.slice(from),
        ...options.slice(0, Math.max(0, from)),
      ];
      const hit = ordered.find((o) => o.label.toLowerCase().startsWith(needle));
      if (hit) setActive(options.indexOf(hit));
    }
  };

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
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(error ? errId : "", hint ? hintId : "").trim() || undefined}
        disabled={disabled}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleKey}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 border bg-surface px-4 py-3 text-left text-[0.95rem] transition-colors",
          error ? "border-status-full" : "border-rule-strong hover:border-ink",
          disabled && "cursor-not-allowed opacity-55"
        )}
      >
        <span className={cn("truncate", !selected && "text-ink-faint")}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          viewBox="0 0 16 16"
          className={cn(
            "size-3.5 shrink-0 transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden="true"
        >
          <path
            d="M3.5 6L8 10.5 12.5 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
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
          <ul
            id={listId}
            ref={listRef}
            role="listbox"
            aria-label={label}
            aria-activedescendant={active >= 0 ? `${baseId}-opt-${active}` : undefined}
            tabIndex={-1}
            className="fixed z-(--z-overlay) max-h-64 overflow-y-auto border border-ink bg-surface py-1 shadow-xl"
            style={{
              left: rect.left,
              width: rect.width,
              top: Math.min(rect.bottom + 4, window.innerHeight - 40),
              maxHeight: Math.max(160, window.innerHeight - rect.bottom - 24),
            }}
          >
            {options.length === 0 && (
              <li className="px-4 py-3 text-sm text-ink-muted">{emptyText}</li>
            )}
            {options.map((o, i) => {
              const isSelected = o.value === value;
              return (
                <li
                  key={o.value}
                  id={`${baseId}-opt-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActive(i)}
                  onClick={() => commit(i)}
                  className={cn(
                    "cursor-pointer px-4 py-2.5 text-[0.95rem]",
                    i === active && "bg-accent-soft",
                    isSelected && "font-medium"
                  )}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{o.label}</span>
                    {isSelected && (
                      <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden="true">
                        <path
                          d="M3 8.5l3.5 3.5L13 5"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      </svg>
                    )}
                  </span>
                  {o.hint && (
                    <span className="mt-0.5 block text-xs text-ink-muted">{o.hint}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </Portal>
      )}
    </div>
  );
}
