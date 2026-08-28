/* =============================================================================
   KERANGKA KOSONG UNTUK DATABASE SUNGGUHAN
   -----------------------------------------------------------------------------
   Belum tersambung ke apa pun. Ini sengaja disediakan supaya pindah dari
   penyimpanan lokal ke database nanti hanya menyentuh satu file.

   Cara memakainya nanti:
     1. Isi setiap fungsi di bawah dengan panggilan ke database pilihan
        (misalnya Supabase, Postgres, atau lainnya).
     2. Buka src/lib/storage/index.ts dan ganti localStore menjadi dbStore.
     3. Tidak ada file lain yang perlu diubah.

   Bentuk tabel yang disarankan (bookings):
     id            text primary key
     created_at    timestamptz
     status        text          -- baru | masuk | dikerjakan | selesai
     name          text
     whatsapp      text
     brand         text
     model         text
     year          text
     service_id    text
     symptoms      text[]
     complaint     text
     date_iso      date
     time          text          -- mode bengkel
     time_range_id text          -- mode panggilan
     address       text          -- mode panggilan
     area          text          -- mode panggilan
     source_url    text

   Dan tabel blocked_slots:
     date_iso      date
     time          text
     primary key (date_iso, time)
   ========================================================================== */

import type { BookingStatus } from "@/data/catalog";
import type { BookingInput } from "@/lib/validation";
import type { BookingRecord, BookingStore } from "./adapter";

const NOT_WIRED = () => {
  throw new Error(
    "dbStore belum disambungkan. Isi src/lib/storage/db-store.ts terlebih dahulu."
  );
};

export const dbStore: BookingStore = {
  async list(): Promise<BookingRecord[]> {
    return NOT_WIRED();
  },
  async listByDate(_dateISO: string): Promise<BookingRecord[]> {
    return NOT_WIRED();
  },
  async create(_input: BookingInput): Promise<BookingRecord> {
    return NOT_WIRED();
  },
  async updateStatus(_id: string, _status: BookingStatus): Promise<void> {
    return NOT_WIRED();
  },
  async remove(_id: string): Promise<void> {
    return NOT_WIRED();
  },
  async blockedSlots(_dateISO: string): Promise<string[]> {
    return NOT_WIRED();
  },
  async toggleBlockedSlot(_dateISO: string, _time: string): Promise<void> {
    return NOT_WIRED();
  },
  async reset(): Promise<void> {
    return NOT_WIRED();
  },
  subscribe(_listener: () => void): () => void {
    return () => {};
  },
};
