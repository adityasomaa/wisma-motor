"use client";

/* Halaman admin sederhana. DEMO, bukan sistem sungguhan.
   Datanya ada di penyimpanan browser ini saja, tidak ada server, tidak ada
   login. Jangan dipakai untuk data pelanggan sungguhan. */

import { useCallback, useEffect, useMemo, useState } from "react";
import { CLIENT, IS_MOBILE_MODE } from "@/config/client.config";
import { BOOKING_STATUSES, findCategory, type BookingStatus } from "@/data/catalog";
import { DateField } from "@/components/ui/date-field";
import { Listbox } from "@/components/ui/listbox";
import { Modal } from "@/components/ui/modal";
import { store, type BookingRecord } from "@/lib/storage";
import { useIsClient, useNow, useToday } from "@/lib/clock";
import { buildSlots, hoursForDate, type Slot } from "@/lib/slots";
import { displayTime, formatLongDate } from "@/lib/time";
import { cn } from "@/lib/cn";

export function AdminBoard() {
  const mounted = useIsClient();
  const now = useNow();
  const today = useToday();

  const [chosenDate, setChosenDate] = useState("");
  const dateISO = chosenDate || today;

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);

  const load = useCallback(async () => {
    if (!dateISO) return;
    const [list, blockedList] = await Promise.all([
      store.listByDate(dateISO),
      store.blockedSlots(dateISO),
    ]);
    setBookings(list);
    setBlocked(blockedList);
  }, [dateISO]);

  useEffect(() => {
    // Ini berlangganan ke penyimpanan di luar React, bukan turunan dari state
    // lain, jadi memang tempatnya di dalam efek.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    return store.subscribe(load);
  }, [load]);

  const slots: Slot[] = useMemo(() => {
    if (!dateISO || !now) return [];
    const taken: Record<string, number> = {};
    bookings.forEach((b) => {
      if (b.status === "selesai") return;
      taken[b.time] = (taken[b.time] ?? 0) + 1;
    });
    return buildSlots({ dateISO, taken, blocked, now });
  }, [dateISO, bookings, blocked, now]);

  if (!mounted) {
    return <p className="text-sm text-ink-muted">Memuat data demo.</p>;
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Penanda demo */}
      <div className="border border-dashed border-rule-strong bg-panel p-5">
        <p className="eyebrow">Halaman demo</p>
        <h1 className="h-sub mt-3">Papan booking {CLIENT.name}</h1>
        <p className="prose-lead mt-3 text-sm">
          Halaman ini contoh tampilan, bukan sistem yang sudah jalan. Tidak ada
          server dan tidak ada login. Semua data hanya tersimpan di browser ini
          dan tidak terlihat dari perangkat lain. Rute ini juga dikecualikan dari
          sitemap dan diberi noindex.
        </p>
      </div>

      {/* Kendali */}
      <div className="flex flex-col gap-6 border-t border-rule pt-8 md:flex-row md:items-end md:justify-between">
        <div className="w-full max-w-xs">
          <DateField
            label="Tanggal"
            value={dateISO}
            onChange={setChosenDate}
            minISO="2000-01-01"
          />
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-fit cursor-pointer border border-status-full px-4 py-2.5 text-sm text-status-full transition-colors hover:bg-status-full hover:text-ink-inverse"
        >
          Reset demo
        </button>
      </div>

      {/* Slot dan pemblokiran manual */}
      <section className="flex flex-col gap-4 border-t border-rule pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-lg font-medium tracking-tight">
            {IS_MOBILE_MODE ? "Slot (tidak dipakai pada mode panggilan)" : "Slot waktu"}
          </h2>
          <p className="text-sm text-ink-muted">
            {dateISO ? formatLongDate(dateISO) : ""}
          </p>
        </div>

        {IS_MOBILE_MODE ? (
          <p className="border border-rule bg-surface p-5 text-sm text-ink-muted">
            Mode layanan sedang diatur ke panggilan, jadi tidak ada slot ruangan di
            bengkel. Pelanggan memilih rentang waktu, dan pengaturan kapasitas
            dilakukan lewat percakapan.
          </p>
        ) : !hoursForDate(dateISO) ? (
          <p className="border border-rule bg-surface p-5 text-sm text-ink-muted">
            Bengkel tutup pada tanggal ini menurut jam operasional di config.
          </p>
        ) : (
          <>
            <p className="text-sm text-ink-muted">
              Klik satu slot untuk menutupnya (hari libur atau bengkel penuh). Klik
              lagi untuk membukanya kembali.
            </p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {slots.map((s) => (
                <li key={s.time}>
                  <button
                    type="button"
                    onClick={() => store.toggleBlockedSlot(dateISO, s.time)}
                    disabled={s.state === "past"}
                    aria-pressed={s.state === "blocked"}
                    className={cn(
                      "flex w-full cursor-pointer flex-col items-start gap-0.5 border px-3 py-2.5 text-left transition-colors",
                      s.state === "available" && "border-rule-strong hover:border-ink",
                      s.state === "full" && "border-status-full bg-surface",
                      s.state === "blocked" && "border-ink bg-ink text-ink-inverse",
                      s.state === "past" && "cursor-not-allowed border-rule bg-panel"
                    )}
                  >
                    <span className="tabular text-sm">{displayTime(s.time)}</span>
                    <span
                      className={cn(
                        "text-[0.7rem] tracking-wide uppercase",
                        s.state === "blocked" && "text-ink-inverse",
                        s.state === "available" && "text-accent-ink",
                        s.state === "full" && "text-status-full",
                        s.state === "past" && "text-status-past"
                      )}
                    >
                      {s.stateLabel}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* Daftar booking. Tabel dibungkus container yang menggulir sendiri
          supaya tidak menyebabkan gulir horizontal di seluruh halaman. */}
      <section className="flex flex-col gap-4 border-t border-rule pt-8">
        <h2 className="text-lg font-medium tracking-tight">
          Booking pada tanggal ini
        </h2>

        {bookings.length === 0 ? (
          <div className="border border-rule bg-surface p-8 text-center">
            <p className="text-sm text-ink-muted">
              Belum ada booking pada tanggal ini.
            </p>
            <p className="mt-2 text-xs text-ink-faint">
              Coba buat satu lewat halaman Booking Servis untuk melihat alurnya.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto border border-rule">
            <table className="w-full min-w-[52rem] border-collapse text-sm">
              <caption className="sr-only">
                Daftar booking pada {formatLongDate(dateISO)}
              </caption>
              <thead>
                <tr className="border-b border-rule bg-panel text-left">
                  <Th>{IS_MOBILE_MODE ? "Waktu" : "Jam"}</Th>
                  <Th>Nama</Th>
                  <Th>Mobil</Th>
                  <Th>Layanan</Th>
                  <Th>Gejala</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {bookings
                  .slice()
                  .sort((a, b) => (a.time > b.time ? 1 : -1))
                  .map((b) => (
                    <tr key={b.id} className="border-b border-rule last:border-b-0">
                      <Td className="tabular whitespace-nowrap">
                        {IS_MOBILE_MODE ? b.timeRangeId : displayTime(b.time)}
                      </Td>
                      <Td>
                        <span className="block font-medium">{b.name}</span>
                        <span className="block text-xs text-ink-muted">{b.whatsapp}</span>
                      </Td>
                      <Td className="whitespace-nowrap">
                        {b.brand} {b.model}
                        <span className="block text-xs text-ink-muted">{b.year}</span>
                      </Td>
                      <Td>{findCategory(b.serviceId)?.name ?? b.serviceId}</Td>
                      <Td className="max-w-xs">
                        <span className="block text-xs text-ink-muted">
                          {b.symptoms.length > 0 ? b.symptoms.join(", ") : "-"}
                        </span>
                        {b.complaint && (
                          <span className="mt-1 block text-xs">{b.complaint}</span>
                        )}
                      </Td>
                      <Td className="w-44">
                        <Listbox
                          label="Status"
                          value={b.status}
                          options={BOOKING_STATUSES.map((s) => ({
                            value: s.id,
                            label: s.label,
                          }))}
                          onChange={(v) => store.updateStatus(b.id, v as BookingStatus)}
                        />
                      </Td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demo"
      >
        <p className="text-sm text-ink-muted">
          Semua booking dan slot yang ditutup akan dihapus dari browser ini, dan
          data kembali ke kondisi awal. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              await store.reset();
              setConfirmReset(false);
            }}
            className="cursor-pointer bg-status-full px-4 py-2.5 text-sm font-medium text-ink-inverse"
          >
            Ya, kembalikan ke awal
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="cursor-pointer border border-rule-strong px-4 py-2.5 text-sm"
          >
            Batal
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th scope="col" className="px-4 py-3 text-xs font-medium tracking-wide uppercase">
      {children}
    </th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("px-4 py-4 align-top", className)}>{children}</td>;
}
