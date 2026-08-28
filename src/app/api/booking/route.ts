/* Validasi booking di sisi server.
   Ini pemeriksaan yang sebenarnya. Pemeriksaan di browser hanya untuk memberi
   tahu pengguna lebih cepat, dan bisa dilewati siapa saja.

   Catatan jujur: route ini TIDAK menyimpan apa pun. Belum ada database.
   Tugasnya memvalidasi isian dan menyusun pesan WhatsApp yang rapi.
   Penyimpanan sementara ada di browser lewat src/lib/storage/. */

import { NextResponse } from "next/server";
import { EMPTY_BOOKING, hasErrors, validateBooking, type BookingInput } from "@/lib/validation";
import { bookingMessage } from "@/lib/whatsapp";

export const runtime = "nodejs";

const asString = (v: unknown) => (typeof v === "string" ? v : "");

function coerce(raw: unknown): BookingInput {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    ...EMPTY_BOOKING,
    name: asString(r.name).slice(0, 200),
    whatsapp: asString(r.whatsapp).slice(0, 40),
    brand: asString(r.brand).slice(0, 60),
    model: asString(r.model).slice(0, 80),
    year: asString(r.year).slice(0, 8),
    serviceId: asString(r.serviceId).slice(0, 60),
    symptoms: Array.isArray(r.symptoms)
      ? r.symptoms.filter((s): s is string => typeof s === "string").slice(0, 20)
      : [],
    complaint: asString(r.complaint).slice(0, 2000),
    dateISO: asString(r.dateISO).slice(0, 10),
    time: asString(r.time).slice(0, 5),
    timeRangeId: asString(r.timeRangeId).slice(0, 20),
    address: asString(r.address).slice(0, 500),
    area: asString(r.area).slice(0, 120),
    sourceUrl: asString(r.sourceUrl).slice(0, 400),
    website: asString(r.website).slice(0, 200),
  };
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Isian tidak terbaca." },
      { status: 400 }
    );
  }

  const input = coerce(raw);
  const errors = validateBooking(input);

  if (hasErrors(errors)) {
    return NextResponse.json(
      {
        ok: false,
        message: "Ada isian yang belum benar. Periksa bagian yang ditandai.",
        errors,
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: bookingMessage(input),
  });
}
