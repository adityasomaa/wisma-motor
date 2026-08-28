/* Implementasi BookingStore memakai penyimpanan browser.
   INI BUKAN BACKEND. Data hanya ada di browser yang membukanya.
   Dipakai supaya alur booking dan halaman admin bisa didemokan dari ujung ke
   ujung sebelum database tersambung.

   Kalau persetujuan cookie ditolak, data TIDAK ditulis ke localStorage dan
   hanya bertahan selama tab terbuka. Lihat src/lib/consent.ts */

import type { BookingStatus } from "@/data/catalog";
import type { BookingInput } from "@/lib/validation";
import { isStorageAllowed, subscribeConsent } from "@/lib/consent";
import type { BookingRecord, BookingStore } from "./adapter";

const KEY_BOOKINGS = "bengkel.bookings.v1";
const KEY_BLOCKED = "bengkel.blocked.v1";

type BlockedMap = Record<string, string[]>;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** Cadangan saat penyimpanan browser tidak boleh dipakai. */
const memory = new Map<string, string>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = isStorageAllowed()
      ? window.localStorage.getItem(key)
      : (memory.get(key) ?? null);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(value);
  try {
    if (isStorageAllowed()) window.localStorage.setItem(key, raw);
    else memory.set(key, raw);
  } catch {
    memory.set(key, raw);
  }
  notify();
}

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `b_${Date.now().toString(36)}_${performance.now().toString(36).replace(".", "")}`;
}

/* Saat persetujuan berubah, pindahkan atau bersihkan data supaya pilihan
   pengunjung benar-benar berlaku, bukan sekadar tombol hiasan. */
if (typeof window !== "undefined") {
  subscribeConsent(() => {
    if (isStorageAllowed()) {
      // Pindahkan data sesi ini ke penyimpanan permanen.
      memory.forEach((raw, key) => {
        try {
          window.localStorage.setItem(key, raw);
        } catch {
          /* diabaikan */
        }
      });
      memory.clear();
    } else {
      // Persetujuan ditarik: hapus dari penyimpanan browser.
      [KEY_BOOKINGS, KEY_BLOCKED].forEach((key) => {
        try {
          const raw = window.localStorage.getItem(key);
          if (raw) memory.set(key, raw);
          window.localStorage.removeItem(key);
        } catch {
          /* diabaikan */
        }
      });
    }
    notify();
  });
}

export const localStore: BookingStore = {
  async list() {
    return read<BookingRecord[]>(KEY_BOOKINGS, [])
      .slice()
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },

  async listByDate(dateISO) {
    const all = await this.list();
    return all.filter((b) => b.dateISO === dateISO);
  },

  async create(input: BookingInput) {
    const all = read<BookingRecord[]>(KEY_BOOKINGS, []);
    const record: BookingRecord = {
      ...input,
      website: "",
      id: makeId(),
      createdAt: new Date().toISOString(),
      status: "baru",
    };
    write(KEY_BOOKINGS, [...all, record]);
    return record;
  },

  async updateStatus(id: string, status: BookingStatus) {
    const all = read<BookingRecord[]>(KEY_BOOKINGS, []);
    write(
      KEY_BOOKINGS,
      all.map((b) => (b.id === id ? { ...b, status } : b))
    );
  },

  async remove(id: string) {
    const all = read<BookingRecord[]>(KEY_BOOKINGS, []);
    write(
      KEY_BOOKINGS,
      all.filter((b) => b.id !== id)
    );
  },

  async blockedSlots(dateISO: string) {
    return read<BlockedMap>(KEY_BLOCKED, {})[dateISO] ?? [];
  },

  async toggleBlockedSlot(dateISO: string, time: string) {
    const map = read<BlockedMap>(KEY_BLOCKED, {});
    const current = map[dateISO] ?? [];
    const next = current.includes(time)
      ? current.filter((t) => t !== time)
      : [...current, time];
    write(KEY_BLOCKED, { ...map, [dateISO]: next });
  },

  async reset() {
    if (typeof window === "undefined") return;
    [KEY_BOOKINGS, KEY_BLOCKED].forEach((key) => {
      memory.delete(key);
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* diabaikan */
      }
    });
    notify();
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY_BOOKINGS || e.key === KEY_BLOCKED) listener();
    };
    if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (typeof window !== "undefined")
        window.removeEventListener("storage", onStorage);
    };
  },
};
