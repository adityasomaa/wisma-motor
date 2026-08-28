"use client";

/* Banner persetujuan yang benar-benar menggerakkan sesuatu.
   Menolak berarti data booking demo tidak ditulis ke penyimpanan browser.
   Lihat src/lib/consent.ts dan src/lib/storage/local-store.ts

   Catatan lapisan: banner ini berada di bawah skip link dan tirai transisi,
   tetapi di atas kalender dan modal. Di layar kecil banner tidak boleh
   menelan klik tombol WhatsApp melayang, jadi tombol melayang disembunyikan
   selama banner terbuka. */

import { useState, useSyncExternalStore } from "react";
import { getConsent, setConsent, subscribeConsent } from "@/lib/consent";
import { TransitionLink } from "@/components/ui/transition-link";
import { useHoldOverlayLock } from "@/components/providers/overlay-lock";

export function CookieBanner() {
  /* Status persetujuan dibaca lewat useSyncExternalStore supaya nilainya sama
     antara render di server dan di browser, tanpa setState di dalam useEffect. */
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsent,
    () => "granted" as const
  );
  const [dismissed, setDismissed] = useState(false);
  const visible = consent === null && !dismissed;

  useHoldOverlayLock(visible);

  const decide = (v: "granted" | "denied") => {
    setConsent(v);
    setDismissed(true);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="fixed inset-x-0 bottom-0 z-(--z-cookie) border-t border-rule bg-surface"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-5 py-5 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-10">
        <div className="max-w-2xl">
          <p id="cookie-title" className="text-sm font-medium">
            Penyimpanan di browser Anda
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            Situs ini tidak memakai pelacak iklan. Yang disimpan hanya data
            booking percobaan, di browser Anda sendiri. Kalau ditolak, alur
            booking tetap bisa dipakai, tetapi isinya hilang saat tab ditutup.{" "}
            <TransitionLink
              href="/privasi"
              className="text-accent-ink underline underline-offset-4"
            >
              Kebijakan Privasi
            </TransitionLink>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            onClick={() => decide("denied")}
            className="cursor-pointer border border-rule-strong px-4 py-2.5 text-sm transition-colors hover:border-ink"
          >
            Tolak
          </button>
          <button
            type="button"
            onClick={() => decide("granted")}
            className="cursor-pointer bg-accent px-4 py-2.5 text-sm font-medium text-ink-inverse transition-colors hover:bg-accent-hover"
          >
            Izinkan
          </button>
        </div>
      </div>
    </div>
  );
}
