/* Persetujuan cookie yang benar-benar menggerakkan sesuatu.

   Situs ini tidak memakai pelacak iklan dan tidak mengirim data ke pihak lain.
   Yang bisa disimpan hanyalah data booking demo di browser Anda sendiri.

   Kalau persetujuan DITOLAK:
     - Tidak ada data booking yang ditulis ke penyimpanan browser.
     - Data yang terlanjur tersimpan langsung dihapus.
     - Alur booking tetap jalan, tapi isinya hilang saat tab ditutup.
   Lihat pemakaiannya di src/lib/storage/local-store.ts */

export type Consent = "granted" | "denied";

const KEY = "bengkel.consent.v1";
const EVENT = "bengkel:consent";

export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    /* diabaikan */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
}

export function isStorageAllowed(): boolean {
  return getConsent() === "granted";
}

export function subscribeConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
