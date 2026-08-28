/* Pembantu tanggal dan jam.
   Semua perhitungan "sudah lewat" memakai jam sistem yang dibaca ulang,
   bukan akumulasi frame, supaya tetap benar setelah tab ditinggal lama. */

import type { DayKey } from "@/config/client.config";

export const DAY_KEYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const DAY_LABEL: Record<DayKey, string> = {
  mon: "Senin",
  tue: "Selasa",
  wed: "Rabu",
  thu: "Kamis",
  fri: "Jumat",
  sat: "Sabtu",
  sun: "Minggu",
};

export const DAY_ORDER: DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** "2026-08-26" dari objek Date, memakai waktu lokal (bukan UTC). */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Objek Date tengah malam lokal dari "2026-08-26". */
export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1, 0, 0, 0, 0);
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = fromISODate(iso);
  return !Number.isNaN(d.getTime()) && toISODate(d) === iso;
}

export function formatLongDate(iso: string): string {
  if (!isValidISODate(iso)) return "";
  const d = fromISODate(iso);
  return `${DAY_LABEL[DAY_KEYS[d.getDay()]]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(iso: string): string {
  if (!isValidISODate(iso)) return "";
  const d = fromISODate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
}

export function dayKeyOf(iso: string): DayKey {
  return DAY_KEYS[fromISODate(iso).getDay()];
}

/** "08:00" -> 480 */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** 480 -> "08:00" */
export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "08:00" -> "08.00" (cara Indonesia menulis jam) */
export function displayTime(hhmm: string): string {
  return hhmm.replace(":", ".");
}

/** Waktu absolut (ms) dari tanggal ISO + jam. Dibandingkan dengan Date.now(). */
export function timestampOf(iso: string, hhmm: string): number {
  const d = fromISODate(iso);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h ?? 0, m ?? 0, 0, 0);
  return d.getTime();
}

export function addDays(iso: string, days: number): string {
  const d = fromISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/** Selisih hari kalender antara dua tanggal ISO. */
export function daysBetween(fromISO: string, toISO: string): number {
  const a = fromISODate(fromISO).getTime();
  const b = fromISODate(toISO).getTime();
  return Math.round((b - a) / 86400000);
}
