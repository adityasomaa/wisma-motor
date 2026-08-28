"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

interface Base {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}

const shell =
  "w-full border bg-surface px-4 py-3 text-[0.95rem] transition-colors placeholder:text-ink-faint";

function Labelled({
  id,
  label,
  required,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="text-xs font-medium tracking-wide text-ink-muted uppercase"
      >
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} role="alert" className="text-xs text-status-full">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  required,
  placeholder,
  disabled,
  type = "text",
  inputMode,
  autoComplete,
  maxLength,
}: Base & {
  type?: string;
  inputMode?: "text" | "tel" | "numeric";
  autoComplete?: string;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <Labelled id={id} label={label} required={required} hint={hint} error={error}>
      <input
        id={id}
        type={type}
        value={value}
        inputMode={inputMode}
        autoComplete={autoComplete}
        maxLength={maxLength}
        disabled={disabled}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(error ? `${id}-err` : "", hint ? `${id}-hint` : "").trim() || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          shell,
          error ? "border-status-full" : "border-rule-strong hover:border-ink focus:border-ink"
        )}
      />
    </Labelled>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  error,
  hint,
  required,
  placeholder,
  rows = 4,
  maxLength = 1000,
}: Base & { rows?: number; maxLength?: number }) {
  const id = useId();
  return (
    <Labelled id={id} label={label} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(error ? `${id}-err` : "", hint ? `${id}-hint` : "").trim() || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          shell,
          "resize-y",
          error ? "border-status-full" : "border-rule-strong hover:border-ink focus:border-ink"
        )}
      />
    </Labelled>
  );
}
