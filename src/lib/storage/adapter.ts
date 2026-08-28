/* =============================================================================
   LAPISAN ADAPTER PENYIMPANAN
   -----------------------------------------------------------------------------
   Belum ada backend. Semua data booking saat ini disimpan di penyimpanan lokal
   browser (localStorage) supaya alur booking bisa dicoba dari ujung ke ujung.

   Semua akses data lewat antarmuka di bawah ini. TIDAK ADA komponen yang boleh
   memanggil localStorage langsung. Menyambungkan database nanti cukup dengan
   membuat satu implementasi baru dari BookingStore, lalu mengganti satu baris
   di src/lib/storage/index.ts
   ========================================================================== */

import type { BookingStatus } from "@/data/catalog";
import type { BookingInput } from "@/lib/validation";

export interface BookingRecord extends BookingInput {
  id: string;
  /** ISO timestamp saat booking dibuat. */
  createdAt: string;
  status: BookingStatus;
}

export interface BookingStore {
  /** Semua booking, terbaru dulu. */
  list(): Promise<BookingRecord[]>;
  /** Booking pada satu tanggal. */
  listByDate(dateISO: string): Promise<BookingRecord[]>;
  create(input: BookingInput): Promise<BookingRecord>;
  updateStatus(id: string, status: BookingStatus): Promise<void>;
  remove(id: string): Promise<void>;

  /** Jam yang diblokir manual oleh bengkel (libur, bengkel penuh). */
  blockedSlots(dateISO: string): Promise<string[]>;
  toggleBlockedSlot(dateISO: string, time: string): Promise<void>;

  /** Kembalikan semua data ke kondisi awal. */
  reset(): Promise<void>;

  /** Dipanggil komponen supaya ikut ter-update saat data berubah. */
  subscribe(listener: () => void): () => void;
}
