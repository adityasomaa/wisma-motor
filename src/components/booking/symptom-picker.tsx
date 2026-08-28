"use client";

/* Kolom keluhan tidak dibiarkan kosong.
   Gejala umum bisa dicentang dulu, kolom bebas tetap ada di bawahnya. */

import { COMMON_SYMPTOMS } from "@/data/catalog";
import { cn } from "@/lib/cn";

export function SymptomPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (s: string) =>
    onChange(value.includes(s) ? value.filter((v) => v !== s) : [...value, s]);

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-xs font-medium tracking-wide text-ink-muted uppercase">
        Gejala yang dirasakan
      </legend>
      <p className="text-xs text-ink-muted">
        Centang yang paling mendekati. Boleh lebih dari satu.
      </p>
      <ul className="flex flex-wrap gap-2">
        {COMMON_SYMPTOMS.map((s) => {
          const on = value.includes(s);
          return (
            <li key={s}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm transition-colors",
                  on
                    ? "border-accent bg-accent-soft text-ink"
                    : "border-rule-strong hover:border-ink"
                )}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(s)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center border",
                    on ? "border-accent-ink bg-accent-ink" : "border-rule-strong"
                  )}
                >
                  {on && (
                    <svg viewBox="0 0 12 12" className="size-2.5" aria-hidden="true">
                      <path
                        d="M2 6.5l2.6 2.6L10 3.5"
                        stroke="var(--ink-inverse)"
                        strokeWidth="1.8"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
                {s}
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
