/* Perhitungan slot waktu di bengkel (hanya dipakai pada mode "workshop").
   Aturan yang dijaga:
     - Slot dihitung dari jam operasional di config.
     - Slot yang sudah dibooking sampai kapasitas tidak bisa dipilih lagi.
     - Slot yang sudah lewat tidak bisa dipilih. "Sudah lewat" dihitung dari
       Date.now() yang dibaca ulang, bukan dari akumulasi frame.
     - Jarak minimal pemesanan (minLeadHours) ikut memblokir slot terdekat. */

import { CLIENT, type DayHours } from "@/config/client.config";
import { dayKeyOf, fromMinutes, timestampOf, toMinutes } from "@/lib/time";

export type SlotState = "available" | "full" | "past" | "blocked";

export interface Slot {
  /** "09:00" */
  time: string;
  state: SlotState;
  /** Label teks status. Status TIDAK dibedakan lewat warna saja. */
  stateLabel: string;
  taken: number;
  capacity: number;
}

/** Jam operasional untuk satu tanggal. null berarti tutup pada hari itu. */
export function hoursForDate(iso: string): DayHours {
  if (!CLIENT.hoursConfirmed) {
    // Jam operasional belum dikonfirmasi pemilik bengkel.
    // Dipakai rentang sementara dari config, dan UI menampilkan peringatan.
    return CLIENT.booking.fallbackHours;
  }
  return CLIENT.hours[dayKeyOf(iso)];
}

function inBreak(minute: number, slotLength: number): boolean {
  return CLIENT.booking.breaks.some((b) => {
    const s = toMinutes(b.start);
    const e = toMinutes(b.end);
    return minute < e && minute + slotLength > s;
  });
}

export interface BuildSlotsInput {
  dateISO: string;
  /** Jumlah booking per jam, contoh { "09:00": 1 }. */
  taken: Record<string, number>;
  /** Jam yang diblokir manual dari halaman admin. */
  blocked: string[];
  /** Waktu sekarang dalam ms. Selalu berikan Date.now() yang baru dibaca. */
  now: number;
}

export function buildSlots({ dateISO, taken, blocked, now }: BuildSlotsInput): Slot[] {
  const hours = hoursForDate(dateISO);
  if (!hours) return [];

  const { slotMinutes, minLeadHours, slotCapacity } = CLIENT.booking;
  const start = toMinutes(hours.open);
  const end = toMinutes(hours.close);
  const earliest = now + minLeadHours * 3600 * 1000;

  const slots: Slot[] = [];
  for (let m = start; m + slotMinutes <= end; m += slotMinutes) {
    if (inBreak(m, slotMinutes)) continue;

    const time = fromMinutes(m);
    const takenCount = taken[time] ?? 0;
    const ts = timestampOf(dateISO, time);

    let state: SlotState;
    if (ts < earliest) state = "past";
    else if (blocked.includes(time)) state = "blocked";
    else if (takenCount >= slotCapacity) state = "full";
    else state = "available";

    slots.push({
      time,
      state,
      stateLabel: STATE_LABEL[state],
      taken: takenCount,
      capacity: slotCapacity,
    });
  }
  return slots;
}

export const STATE_LABEL: Record<SlotState, string> = {
  available: "Tersedia",
  full: "Penuh",
  past: "Sudah lewat",
  blocked: "Ditutup",
};

/** Dipakai validasi server: apakah jam ini sah untuk tanggal tersebut. */
export function isSlotTimeValid(dateISO: string, time: string): boolean {
  const hours = hoursForDate(dateISO);
  if (!hours) return false;
  const m = toMinutes(time);
  const { slotMinutes } = CLIENT.booking;
  if (m < toMinutes(hours.open)) return false;
  if (m + slotMinutes > toMinutes(hours.close)) return false;
  if ((m - toMinutes(hours.open)) % slotMinutes !== 0) return false;
  if (inBreak(m, slotMinutes)) return false;
  return true;
}
