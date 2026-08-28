/* Satu-satunya tempat yang memilih penyimpanan mana yang dipakai.
   Ganti localStore menjadi dbStore setelah src/lib/storage/db-store.ts diisi. */

import type { BookingStore } from "./adapter";
import { localStore } from "./local-store";
// import { dbStore } from "./db-store";

export const store: BookingStore = localStore;

export type { BookingRecord, BookingStore } from "./adapter";
