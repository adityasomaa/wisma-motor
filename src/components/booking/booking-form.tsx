"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  CLIENT,
  IS_MOBILE_MODE,
  hasServiceAreas,
} from "@/config/client.config";
import { CAR_BRANDS, SERVICE_CATEGORIES, TIME_RANGES } from "@/data/catalog";
import { DateField } from "@/components/ui/date-field";
import { Listbox } from "@/components/ui/listbox";
import { TextArea, TextField } from "@/components/ui/field";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { ActionLink } from "@/components/ui/action-link";
import { SlotPicker } from "@/components/booking/slot-picker";
import { SymptomPicker } from "@/components/booking/symptom-picker";
import { store } from "@/lib/storage";
import { addDays, formatLongDate, displayTime } from "@/lib/time";
import { useToday } from "@/lib/clock";
import {
  EMPTY_BOOKING,
  hasErrors,
  validateBooking,
  type BookingInput,
  type FieldErrors,
} from "@/lib/validation";
import { cn } from "@/lib/cn";

const AREA_OTHER = "__lainnya__";

export function BookingForm() {
  const search = useSearchParams();
  const router = useRouter();

  /* Layanan yang dipilih dari halaman Layanan ikut terbawa lewat ?layanan=
     dan dipakai sebagai nilai awal, bukan disuntikkan lewat useEffect. */
  const [draft, setForm] = useState<BookingInput>(() => {
    const preset = search.get("layanan");
    return preset && SERVICE_CATEGORIES.some((c) => c.id === preset)
      ? { ...EMPTY_BOOKING, serviceId: preset }
      : EMPTY_BOOKING;
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<{ message: string; input: BookingInput } | null>(null);
  const [areaChoice, setAreaChoice] = useState("");
  const today = useToday();
  const summaryRef = useRef<HTMLDivElement>(null);

  const form = draft;

  const set = useCallback(<K extends keyof BookingInput>(key: K, value: BookingInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!(key in e)) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }, []);

  const brandEntry = useMemo(
    () => CAR_BRANDS.find((b) => b.brand === form.brand),
    [form.brand]
  );
  const modelOptions = useMemo(
    () => (brandEntry?.models ?? []).map((m) => ({ value: m, label: m })),
    [brandEntry]
  );

  /* Mengganti merek mengosongkan tipe. Tidak boleh menyisakan pilihan lama
     yang sudah tidak sah untuk merek yang baru. */
  const onBrandChange = (brand: string) => {
    setForm((f) => ({ ...f, brand, model: "" }));
    setErrors((e) => {
      const next = { ...e };
      delete next.brand;
      delete next.model;
      return next;
    });
  };

  /* Area di luar daftar ditolak sebelum pelanggan mengisi sampai akhir. */
  const areaRejected =
    IS_MOBILE_MODE && hasServiceAreas && areaChoice === AREA_OTHER;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    /* URL halaman asal dilampirkan saat kirim, supaya montir tahu pesan ini
       datang dari halaman yang mana. */
    const form = { ...draft, sourceUrl: window.location.href };
    setForm(form);

    const local = validateBooking(form);
    if (hasErrors(local)) {
      setErrors(local);
      const first = Object.keys(local)[0];
      document
        .querySelector(`[data-field="${first}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrors(data.errors ?? {});
        setServerError(data.message ?? "Permintaan ditolak. Periksa lagi isiannya.");
        setSubmitting(false);
        return;
      }

      await store.create(form);
      setDone({ message: data.message as string, input: form });
      setSubmitting(false);
      window.setTimeout(() => summaryRef.current?.focus(), 60);
    } catch {
      setServerError("Gagal menghubungi server. Coba lagi sebentar lagi.");
      setSubmitting(false);
    }
  };

  /* --- Tampilan setelah berhasil --------------------------------------- */
  if (done) {
    const b = done.input;
    return (
      <div
        ref={summaryRef}
        tabIndex={-1}
        className="border border-accent-line bg-accent-soft p-6 outline-none sm:p-8"
      >
        <p className="eyebrow">Permintaan tersimpan</p>
        <h2 className="h-sub mt-3">Langkah terakhir: kirim ke WhatsApp</h2>
        <p className="prose-lead mt-4 text-[0.95rem]">
          Jadwal belum terkunci sebelum dikonfirmasi bengkel. Kirim ringkasan di bawah
          lewat WhatsApp supaya montir bisa memastikan jadwalnya.
        </p>

        <dl className="mt-6 grid gap-x-8 gap-y-3 border-t border-accent-line pt-6 text-sm sm:grid-cols-2">
          <Row k="Nama" v={b.name} />
          <Row k="Mobil" v={`${b.brand} ${b.model}`} />
          <Row k="Tahun" v={b.year} />
          <Row
            k="Layanan"
            v={SERVICE_CATEGORIES.find((c) => c.id === b.serviceId)?.name ?? b.serviceId}
          />
          <Row k="Tanggal" v={formatLongDate(b.dateISO)} />
          {IS_MOBILE_MODE ? (
            <>
              <Row k="Waktu" v={TIME_RANGES.find((r) => r.id === b.timeRangeId)?.label ?? ""} />
              <Row k="Area" v={b.area} />
              <Row k="Alamat" v={b.address} />
            </>
          ) : (
            <Row k="Jam" v={displayTime(b.time)} />
          )}
        </dl>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          <WhatsAppLink
            label="Kirim permintaan servis"
            message={done.message}
            variant="solid"
          />
          <button
            type="button"
            onClick={() => {
              setDone(null);
              setForm({ ...EMPTY_BOOKING, sourceUrl: window.location.href });
              router.refresh();
            }}
            className="cursor-pointer text-sm text-accent-ink underline underline-offset-4 hover:text-ink"
          >
            Buat permintaan lain
          </button>
        </div>

        <details className="mt-7 border-t border-accent-line pt-5">
          <summary className="cursor-pointer text-sm font-medium">
            Lihat pesan yang akan dikirim
          </summary>
          <pre
            data-booking-message
            className="mt-3 overflow-auto border border-accent-line bg-surface p-4 text-xs leading-relaxed whitespace-pre-wrap"
          >
            {done.message}
          </pre>
        </details>
      </div>
    );
  }

  /* --- Form ------------------------------------------------------------- */
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-10">
      {/* Honeypot. Disembunyikan dengan clip, bukan posisi negatif. */}
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website ?? ""}
          onChange={(e) => set("website", e.target.value)}
        />
      </div>

      <Group title="Tentang Anda" step="01">
        <div className="grid gap-6 sm:grid-cols-2">
          <div data-field="name">
            <TextField
              label="Nama"
              required
              value={form.name}
              onChange={(v) => set("name", v)}
              error={errors.name}
              placeholder="Nama yang bisa dipanggil montir"
              autoComplete="name"
              maxLength={80}
            />
          </div>
          <div data-field="whatsapp">
            <TextField
              label="Nomor WhatsApp"
              required
              type="tel"
              inputMode="tel"
              value={form.whatsapp}
              onChange={(v) => set("whatsapp", v)}
              error={errors.whatsapp}
              placeholder="0812 3456 7890"
              autoComplete="tel"
              hint="Dipakai untuk konfirmasi jadwal."
            />
          </div>
        </div>
      </Group>

      <Group title="Kendaraan" step="02">
        <div className="grid gap-6 sm:grid-cols-3">
          <div data-field="brand">
            <Listbox
              label="Merek"
              required
              value={form.brand}
              onChange={onBrandChange}
              options={CAR_BRANDS.map((b) => ({ value: b.brand, label: b.brand }))}
              error={errors.brand}
              placeholder="Pilih merek"
            />
          </div>
          <div data-field="model">
            {modelOptions.length > 0 ? (
              <Listbox
                label="Tipe"
                required
                value={form.model}
                onChange={(v) => set("model", v)}
                options={modelOptions}
                error={errors.model}
                placeholder={form.brand ? "Pilih tipe" : "Pilih merek dulu"}
                disabled={!form.brand}
                emptyText="Pilih merek dulu."
              />
            ) : (
              <TextField
                label="Tipe"
                required
                value={form.model}
                onChange={(v) => set("model", v)}
                error={errors.model}
                placeholder={form.brand ? "Tulis tipe mobil" : "Pilih merek dulu"}
                disabled={!form.brand}
                maxLength={60}
              />
            )}
          </div>
          <div data-field="year">
            <TextField
              label="Tahun"
              required
              inputMode="numeric"
              value={form.year}
              onChange={(v) => set("year", v.replace(/[^\d]/g, "").slice(0, 4))}
              error={errors.year}
              placeholder="2018"
            />
          </div>
        </div>
      </Group>

      <Group title="Keperluan" step="03">
        <div className="flex flex-col gap-6">
          <div data-field="serviceId">
            <Listbox
              label="Jenis layanan"
              required
              value={form.serviceId}
              onChange={(v) => set("serviceId", v)}
              options={SERVICE_CATEGORIES.map((c) => ({
                value: c.id,
                label: c.name,
                hint: c.summary,
              }))}
              error={errors.serviceId}
              placeholder="Pilih jenis layanan"
            />
          </div>

          <SymptomPicker value={form.symptoms} onChange={(v) => set("symptoms", v)} />

          <div data-field="complaint">
            <TextArea
              label="Keluhan tambahan"
              value={form.complaint}
              onChange={(v) => set("complaint", v)}
              error={errors.complaint}
              rows={4}
              placeholder="Ceritakan sejak kapan, di kondisi apa muncul, dan apa yang sudah pernah dikerjakan."
              hint="Makin jelas keluhannya, makin sedikit pertanyaan susulan."
            />
          </div>
        </div>
      </Group>

      {IS_MOBILE_MODE && (
        <Group title="Lokasi Anda" step="04">
          <div className="flex flex-col gap-6">
            <div data-field="area">
              {hasServiceAreas ? (
                <Listbox
                  label="Area"
                  required
                  value={areaChoice === AREA_OTHER ? AREA_OTHER : form.area}
                  onChange={(v) => {
                    setAreaChoice(v);
                    set("area", v === AREA_OTHER ? "" : v);
                  }}
                  options={[
                    ...CLIENT.serviceAreas.map((a) => ({ value: a, label: a })),
                    { value: AREA_OTHER, label: "Area saya tidak ada di daftar" },
                  ]}
                  error={errors.area}
                  placeholder="Pilih area"
                />
              ) : (
                <TextField
                  label="Area"
                  required
                  value={form.area}
                  onChange={(v) => set("area", v)}
                  error={errors.area}
                  placeholder="Kelurahan atau kawasan"
                  hint="Daftar area yang dilayani belum diisi pemilik bengkel. Jangkauan akan dipastikan lewat WhatsApp."
                />
              )}
            </div>

            {areaRejected && (
              <div
                role="alert"
                className="border border-status-full bg-surface p-5 text-sm"
              >
                <p className="font-medium">Area itu belum terlayani.</p>
                <p className="mt-2 text-ink-muted">
                  Tidak perlu mengisi form sampai akhir. Tanyakan langsung lewat
                  WhatsApp, mungkin ada jadwal khusus yang bisa diatur.
                </p>
                <div className="mt-4">
                  <WhatsAppLink label="Tanya jangkauan area" variant="outline" />
                </div>
              </div>
            )}

            <div data-field="address">
              <TextArea
                label="Alamat lengkap"
                required
                rows={3}
                value={form.address}
                onChange={(v) => set("address", v)}
                error={errors.address}
                placeholder="Nama jalan, nomor, dan patokan terdekat."
                maxLength={300}
              />
            </div>
          </div>
        </Group>
      )}

      <Group title="Waktu" step={IS_MOBILE_MODE ? "05" : "04"}>
        <div className="flex flex-col gap-6">
          <div data-field="dateISO" className="sm:max-w-sm">
            <DateField
              label="Tanggal"
              required
              value={form.dateISO}
              onChange={(v) => set("dateISO", v)}
              minISO={today || undefined}
              maxISO={today ? addDays(today, CLIENT.booking.maxAdvanceDays) : undefined}
              error={errors.dateISO}
              hint={`Paling jauh ${CLIENT.booking.maxAdvanceDays} hari ke depan.`}
            />
          </div>

          {IS_MOBILE_MODE ? (
            <div data-field="timeRangeId" className="sm:max-w-sm">
              <Listbox
                label="Rentang waktu"
                required
                value={form.timeRangeId}
                onChange={(v) => set("timeRangeId", v)}
                options={TIME_RANGES.map((r) => ({ value: r.id, label: r.label }))}
                error={errors.timeRangeId}
                placeholder="Pilih rentang waktu"
                hint="Montir datang ke lokasi Anda dalam rentang ini."
              />
            </div>
          ) : (
            <div data-field="time">
              <SlotPicker
                dateISO={form.dateISO}
                value={form.time}
                onChange={(v) => set("time", v)}
                error={errors.time}
              />
            </div>
          )}
        </div>
      </Group>

      {serverError && (
        <p role="alert" className="border border-status-full bg-surface px-4 py-3 text-sm text-status-full">
          {serverError}
        </p>
      )}

      <div className="flex flex-col gap-4 border-t border-rule pt-8">
        <div className="flex flex-wrap items-center gap-5">
          <button
            type="submit"
            disabled={submitting || areaRejected}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-2 bg-accent px-6 py-3.5 text-sm font-medium text-ink-inverse transition-colors hover:bg-accent-hover",
              (submitting || areaRejected) && "cursor-not-allowed opacity-60"
            )}
          >
            {submitting ? "Memeriksa isian" : "Ajukan jadwal servis"}
          </button>
          <ActionLink href="/layanan">Lihat daftar layanan dulu</ActionLink>
        </div>
        <p className="text-xs text-ink-muted">
          Permintaan ini belum mengunci jadwal. Bengkel akan mengonfirmasi lewat
          WhatsApp. Tidak ada pembayaran apa pun di halaman ini.
        </p>
      </div>
    </form>
  );
}

function Group({
  title,
  step,
  children,
}: {
  title: string;
  step: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-6 border-t border-rule pt-8 first:border-t-0 first:pt-0">
      <div className="flex items-baseline gap-4">
        <span className="eyebrow tabular">{step}</span>
        <h2 className="text-lg font-medium tracking-tight">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs tracking-wide text-ink-muted uppercase">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
