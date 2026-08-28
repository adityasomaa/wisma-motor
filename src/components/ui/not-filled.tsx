/* Penanda untuk data yang belum dikonfirmasi pemilik bengkel.
   Sengaja terlihat jelas dan mengarahkan pengunjung bertanya lewat WhatsApp,
   bukan menampilkan angka atau janji karangan. */

import { cn } from "@/lib/cn";

export function NotFilled({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border border-dashed border-rule-strong bg-panel px-2 py-1 text-xs text-ink-muted",
        className
      )}
      data-not-filled="true"
    >
      <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
        <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1" fill="none" />
        <path d="M6 3.4v3.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="6" cy="8.6" r="0.7" fill="currentColor" />
      </svg>
      {children}
    </span>
  );
}

/** Blok pertanyaan untuk hal yang belum bisa dipastikan lewat website. */
export function AskInstead({
  question,
  children,
}: {
  question: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-rule bg-surface p-5 sm:p-6">
      <p className="text-[0.95rem] font-medium">{question}</p>
      <div className="mt-3 flex flex-col items-start gap-4 text-sm text-ink-muted">
        {children}
      </div>
    </div>
  );
}
