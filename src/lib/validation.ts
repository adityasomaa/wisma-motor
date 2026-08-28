/* Skema dan validasi booking.
   File ini dipakai DUA KALI: di browser untuk memberi pesan cepat, dan di
   server (src/app/api/booking/route.ts) sebagai pemeriksaan yang sebenarnya.
   Jangan menaruh aturan validasi di komponen. Taruh di sini saja. */

import {
  CLIENT,
  IS_MOBILE_MODE,
  hasServiceAreas,
} from "@/config/client.config";
import { CAR_BRANDS, COMMON_SYMPTOMS, SERVICE_CATEGORIES, TIME_RANGES } from "@/data/catalog";
import { isSlotTimeValid } from "@/lib/slots";
import { addDays, daysBetween, isValidISODate, timestampOf, toISODate } from "@/lib/time";

export interface BookingInput {
  name: string;
  whatsapp: string;
  brand: string;
  model: string;
  year: string;
  serviceId: string;
  symptoms: string[];
  complaint: string;
  dateISO: string;
  /** Mode bengkel: jam slot, contoh "09:00". */
  time: string;
  /** Mode panggilan: id rentang waktu, contoh "pagi". */
  timeRangeId: string;
  /** Mode panggilan saja. */
  address: string;
  area: string;
  /** Halaman tempat form ini dibuka. Ikut dikirim ke WhatsApp. */
  sourceUrl: string;
  /** Honeypot. Harus tetap kosong. */
  website?: string;
}

export type FieldErrors = Partial<Record<keyof BookingInput, string>>;

export const EMPTY_BOOKING: BookingInput = {
  name: "",
  whatsapp: "",
  brand: "",
  model: "",
  year: "",
  serviceId: "",
  symptoms: [],
  complaint: "",
  dateISO: "",
  time: "",
  timeRangeId: "",
  address: "",
  area: "",
  sourceUrl: "",
};

const MIN_YEAR = 1960;
const currentYear = () => new Date().getFullYear();

/** Nomor Indonesia: 08xx, 8xx, +628xx, atau 628xx. Disimpan sebagai 62xxxxxxxx. */
export function normalisePhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("8")) return "62" + digits;
  return digits;
}

export function isValidPhone(raw: string): boolean {
  const n = normalisePhone(raw);
  return /^62\d{8,13}$/.test(n);
}

/** Cek apakah area yang diketik ada di daftar area yang dilayani. */
export function isAreaServed(area: string): boolean {
  if (!hasServiceAreas) return true; // Daftar belum diisi: jangan menolak siapa pun.
  const a = area.trim().toLowerCase();
  return CLIENT.serviceAreas.some((s) => s.trim().toLowerCase() === a);
}

export function validateBooking(input: BookingInput): FieldErrors {
  const e: FieldErrors = {};

  if (input.website && input.website.trim() !== "") {
    e.website = "Pengiriman ditolak.";
    return e;
  }

  const name = input.name.trim();
  if (name.length < 2) e.name = "Tulis nama yang bisa dipanggil montir.";
  else if (name.length > 80) e.name = "Nama terlalu panjang.";

  if (!input.whatsapp.trim()) e.whatsapp = "Nomor WhatsApp wajib diisi.";
  else if (!isValidPhone(input.whatsapp))
    e.whatsapp = "Nomor belum benar. Contoh: 0812 3456 7890.";

  const brandNames = CAR_BRANDS.map((b) => b.brand);
  if (!input.brand.trim()) e.brand = "Pilih merek mobil.";
  else if (!brandNames.includes(input.brand)) e.brand = "Merek tidak dikenali.";

  if (!input.model.trim()) e.model = "Isi tipe mobil.";
  else if (input.model.trim().length > 60) e.model = "Tipe mobil terlalu panjang.";
  else {
    const entry = CAR_BRANDS.find((b) => b.brand === input.brand);
    // Merek dengan daftar tipe: nilainya harus ada di daftar, kecuali "Lainnya".
    if (entry && entry.models.length > 0 && !entry.models.includes(input.model.trim())) {
      e.model = "Tipe tidak cocok dengan merek yang dipilih.";
    }
  }

  const year = Number(input.year);
  if (!input.year.trim()) e.year = "Isi tahun kendaraan.";
  else if (!Number.isInteger(year) || year < MIN_YEAR || year > currentYear() + 1)
    e.year = `Tahun harus antara ${MIN_YEAR} dan ${currentYear() + 1}.`;

  if (!input.serviceId.trim()) e.serviceId = "Pilih jenis layanan.";
  else if (!SERVICE_CATEGORIES.some((c) => c.id === input.serviceId))
    e.serviceId = "Jenis layanan tidak dikenali.";

  if (input.symptoms.some((s) => !COMMON_SYMPTOMS.includes(s)))
    e.symptoms = "Ada gejala yang tidak dikenali.";

  if (input.complaint.trim().length > 1000)
    e.complaint = "Keluhan terlalu panjang. Maksimal 1000 karakter.";
  if (input.symptoms.length === 0 && input.complaint.trim().length < 4)
    e.complaint = "Centang minimal satu gejala, atau tuliskan keluhannya.";

  /* --- Tanggal ---------------------------------------------------------- */
  const todayISO = toISODate(new Date());
  if (!input.dateISO) e.dateISO = "Pilih tanggal.";
  else if (!isValidISODate(input.dateISO)) e.dateISO = "Tanggal tidak sah.";
  else if (daysBetween(todayISO, input.dateISO) < 0)
    e.dateISO = "Tanggal yang sudah lewat tidak bisa dipilih.";
  else if (input.dateISO > addDays(todayISO, CLIENT.booking.maxAdvanceDays))
    e.dateISO = `Pemesanan paling jauh ${CLIENT.booking.maxAdvanceDays} hari ke depan.`;

  /* --- Waktu ------------------------------------------------------------ */
  if (IS_MOBILE_MODE) {
    if (!input.timeRangeId) e.timeRangeId = "Pilih rentang waktu.";
    else if (!TIME_RANGES.some((r) => r.id === input.timeRangeId))
      e.timeRangeId = "Rentang waktu tidak dikenali.";
  } else {
    if (!input.time) e.time = "Pilih jam servis.";
    else if (!e.dateISO && !isSlotTimeValid(input.dateISO, input.time))
      e.time = "Jam itu di luar jam operasional.";
    else if (!e.dateISO) {
      const earliest = Date.now() + CLIENT.booking.minLeadHours * 3600 * 1000;
      if (timestampOf(input.dateISO, input.time) < earliest)
        e.time = `Pemesanan paling cepat ${CLIENT.booking.minLeadHours} jam dari sekarang.`;
    }
  }

  /* --- Mode panggilan: alamat dan area ---------------------------------- */
  if (IS_MOBILE_MODE) {
    if (input.address.trim().length < 8)
      e.address = "Tulis alamat lengkap supaya montir bisa sampai.";
    else if (input.address.trim().length > 300) e.address = "Alamat terlalu panjang.";

    if (!input.area.trim()) e.area = "Pilih atau tulis area Anda.";
    else if (!isAreaServed(input.area))
      e.area = "Area ini belum terlayani. Hubungi WhatsApp untuk memastikan.";
  }

  return e;
}

export const hasErrors = (e: FieldErrors) => Object.keys(e).length > 0;
