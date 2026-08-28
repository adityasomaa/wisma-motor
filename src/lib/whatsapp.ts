/* Penyusun pesan WhatsApp.
   Satu sumber untuk semua tombol WhatsApp di situs, supaya montir selalu
   menerima pesan dengan bentuk yang sama dan tahu dari halaman mana asalnya. */

import { CLIENT, IS_MOBILE_MODE, hasWhatsApp } from "@/config/client.config";
import { findCategory, TIME_RANGES } from "@/data/catalog";
import type { BookingInput } from "@/lib/validation";
import { normalisePhone } from "@/lib/validation";
import { displayTime, formatLongDate } from "@/lib/time";

export function waHref(message: string): string | null {
  if (!hasWhatsApp) return null;
  return `https://wa.me/${CLIENT.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Pesan untuk tombol biasa: menyertakan label tombol dan URL halaman asal. */
export function generalMessage(buttonLabel: string, pageUrl: string): string {
  return [
    `Halo ${CLIENT.name}, saya ingin bertanya.`,
    "",
    `Dari tombol: ${buttonLabel}`,
    `Halaman: ${pageUrl}`,
  ].join("\n");
}

/** Pesan lengkap hasil form booking, dirapikan per baris. */
export function bookingMessage(b: BookingInput): string {
  const service = findCategory(b.serviceId);
  const range = TIME_RANGES.find((r) => r.id === b.timeRangeId);

  const lines: string[] = [
    `Permintaan jadwal servis - ${CLIENT.name}`,
    "",
    `Nama            : ${b.name.trim()}`,
    `WhatsApp        : +${normalisePhone(b.whatsapp)}`,
    `Mobil           : ${b.brand} ${b.model.trim()}`,
    `Tahun           : ${b.year.trim()}`,
    `Jenis layanan   : ${service ? service.name : b.serviceId}`,
    `Tanggal         : ${formatLongDate(b.dateISO)}`,
  ];

  if (IS_MOBILE_MODE) {
    lines.push(`Rentang waktu   : ${range ? range.label : b.timeRangeId}`);
    lines.push(`Area            : ${b.area.trim()}`);
    lines.push(`Alamat          : ${b.address.trim()}`);
  } else {
    lines.push(`Jam             : ${displayTime(b.time)}`);
  }

  lines.push("");
  lines.push("Gejala yang dicentang:");
  if (b.symptoms.length > 0) {
    b.symptoms.forEach((s) => lines.push(`- ${s}`));
  } else {
    lines.push("- (tidak ada yang dicentang)");
  }

  lines.push("");
  lines.push("Keluhan tambahan:");
  lines.push(b.complaint.trim() ? b.complaint.trim() : "(tidak diisi)");

  lines.push("");
  lines.push(`Dikirim dari: ${b.sourceUrl}`);

  return lines.join("\n");
}

/** URL halaman saat ini, lengkap dengan domain. Dipakai di komponen client. */
export function currentPageUrl(pathname: string): string {
  if (typeof window !== "undefined") return window.location.href;
  return `${CLIENT.siteUrl}${pathname}`;
}
