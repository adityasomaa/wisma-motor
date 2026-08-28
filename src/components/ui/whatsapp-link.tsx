"use client";

/* Satu komponen untuk SEMUA tombol WhatsApp di situs.
   Otomatis menyisipkan URL halaman asal dan label tombolnya ke dalam pesan,
   supaya montir langsung tahu pertanyaan ini datang dari mana. */

import { usePathname } from "next/navigation";
import { useState } from "react";
import { CLIENT, hasWhatsApp } from "@/config/client.config";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { currentPageUrl, generalMessage, waHref } from "@/lib/whatsapp";

const WhatsAppGlyph = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.13-1.47-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.51.11-.11.25-.29.37-.44.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.47c-.16 0-.42.06-.64.31-.22.25-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.57.19 1.1.16 1.51.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.11-.22-.17-.47-.29Z" />
  </svg>
);

export type WhatsAppVariant = "solid" | "outline" | "quiet" | "fab";

interface Props {
  /** Label tombol. Ikut dikirim di dalam pesan. */
  label: string;
  /** Pesan khusus. Kalau kosong, dipakai pesan umum + label + URL halaman. */
  message?: string;
  variant?: WhatsAppVariant;
  className?: string;
  children?: React.ReactNode;
  showIcon?: boolean;
}

const VARIANTS: Record<WhatsAppVariant, string> = {
  solid:
    "inline-flex items-center justify-center gap-2 bg-accent px-5 py-3 text-ink-inverse transition-colors hover:bg-accent-hover",
  outline:
    "inline-flex items-center justify-center gap-2 border border-ink px-5 py-3 text-ink transition-colors hover:bg-accent-soft",
  quiet:
    "inline-flex items-center gap-2 text-accent-ink underline underline-offset-4 transition-colors hover:text-ink",
  fab: "inline-flex items-center gap-2 rounded-full bg-accent px-4 py-3 text-ink-inverse shadow-lg transition-colors hover:bg-accent-hover",
};

export function WhatsAppLink({
  label,
  message,
  variant = "solid",
  className,
  children,
  showIcon = true,
}: Props) {
  const pathname = usePathname();
  const [showFallback, setShowFallback] = useState(false);

  const pageUrl = currentPageUrl(pathname);
  const text = message ?? generalMessage(label, pageUrl);
  const href = waHref(text);
  const classes = cn(
    "cursor-pointer text-sm font-medium tracking-tight",
    VARIANTS[variant],
    className
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        data-wa-label={label}
      >
        {showIcon && <WhatsAppGlyph className="size-[1.05em] shrink-0" />}
        {children ?? label}
      </a>
    );
  }

  /* Nomor WhatsApp belum diisi di config. Jangan mengarang nomor.
     Tombol tetap berfungsi: pesan yang akan dikirim ditampilkan apa adanya. */
  return (
    <>
      <button
        type="button"
        onClick={() => setShowFallback(true)}
        className={classes}
        data-wa-label={label}
        data-wa-pending="true"
      >
        {showIcon && <WhatsAppGlyph className="size-[1.05em] shrink-0" />}
        {children ?? label}
      </button>

      <Modal
        open={showFallback}
        onClose={() => setShowFallback(false)}
        title="Nomor WhatsApp belum diisi"
      >
        <p className="text-sm text-ink-muted">
          Nomor WhatsApp {CLIENT.name} belum dimasukkan ke pengaturan situs, jadi
          pesan ini belum bisa dikirim otomatis. Isinya sudah lengkap dan bisa
          disalin.
        </p>
        <pre
          className="mt-4 max-h-64 overflow-auto border border-rule bg-panel p-4 text-xs leading-relaxed whitespace-pre-wrap"
          data-wa-message
        >
          {text}
        </pre>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            className="cursor-pointer border border-ink px-4 py-2 text-sm transition-colors hover:bg-accent-soft"
            onClick={() => navigator.clipboard?.writeText(text)}
          >
            Salin pesan
          </button>
        </div>
        <p className="mt-4 text-xs text-ink-faint">
          Untuk pemilik situs: isi contact.whatsapp di src/config/client.config.ts
        </p>
      </Modal>
    </>
  );
}

export { hasWhatsApp };
