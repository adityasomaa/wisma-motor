"use client";

/* Pemilih slot waktu di bengkel (mode "workshop").
   Status slot dibedakan lewat TEKS, bukan hanya warna:
   Tersedia / Penuh / Sudah lewat / Ditutup. */

import { useEffect, useMemo, useState } from "react";
import { CLIENT } from "@/config/client.config";
import { store } from "@/lib/storage";
import { useIsClient, useNow } from "@/lib/clock";
import { buildSlots, hoursForDate, type Slot } from "@/lib/slots";
import { displayTime } from "@/lib/time";
import { cn } from "@/lib/cn";

interface Props {
  dateISO: string;
  value: string;
  onChange: (time: string) => void;
  error?: string;
}

export function SlotPicker({ dateISO, value, onChange, error }: Props) {
  const [taken, setTaken] = useState<Record<string, number>>({});
  const [blocked, setBlocked] = useState<string[]>([]);

  /* Waktu sekarang dibaca dari jam sistem dan diperbarui berkala, juga saat
     tab kembali aktif. Tidak memakai akumulasi frame, jadi tetap benar setelah
     tab ditinggal lama. */
  const mounted = useIsClient();
  const now = useNow();

  useEffect(() => {
    if (!dateISO) return;
    let alive = true;
    const load = async () => {
      const [bookings, blockedList] = await Promise.all([
        store.listByDate(dateISO),
        store.blockedSlots(dateISO),
      ]);
      if (!alive) return;
      const counts: Record<string, number> = {};
      bookings.forEach((b) => {
        if (b.status === "selesai") return;
        counts[b.time] = (counts[b.time] ?? 0) + 1;
      });
      setTaken(counts);
      setBlocked(blockedList);
    };
    load();
    const unsub = store.subscribe(load);
    return () => {
      alive = false;
      unsub();
    };
  }, [dateISO]);

  const slots: Slot[] = useMemo(() => {
    if (!dateISO || !now) return [];
    return buildSlots({ dateISO, taken, blocked, now });
  }, [dateISO, taken, blocked, now]);

  /* Slot yang sedang dipilih berubah jadi tidak sah: bersihkan pilihannya. */
  useEffect(() => {
    if (!value) return;
    const hit = slots.find((s) => s.time === value);
    if (slots.length > 0 && (!hit || hit.state !== "available")) onChange("");
  }, [slots, value, onChange]);

  if (!dateISO) {
    return (
      <Frame error={error}>
        <p className="text-sm text-ink-muted">Pilih tanggal dulu untuk melihat jam yang tersedia.</p>
      </Frame>
    );
  }

  if (!mounted) {
    return (
      <Frame error={error}>
        <p className="text-sm text-ink-muted">Menyiapkan jam yang tersedia.</p>
      </Frame>
    );
  }

  if (!hoursForDate(dateISO)) {
    return (
      <Frame error={error}>
        <p className="text-sm text-ink-muted">
          Bengkel tutup pada tanggal ini. Silakan pilih tanggal lain.
        </p>
      </Frame>
    );
  }

  if (slots.length === 0) {
    return (
      <Frame error={error}>
        <p className="text-sm text-ink-muted">Tidak ada jam yang bisa dipilih pada tanggal ini.</p>
      </Frame>
    );
  }

  return (
    <Frame error={error}>
      {!CLIENT.hoursConfirmed && (
        <p className="mb-4 border border-dashed border-rule-strong bg-panel px-3 py-2 text-xs text-ink-muted">
          Jam operasional belum dikonfirmasi pemilik bengkel. Jam di bawah memakai
          rentang sementara dan akan dipastikan lewat WhatsApp.
        </p>
      )}

      <ul
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"
        role="radiogroup"
        aria-label="Jam servis"
      >
        {slots.map((s) => {
          const usable = s.state === "available";
          const selected = value === s.time;
          return (
            <li key={s.time}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={!usable}
                onClick={() => onChange(s.time)}
                className={cn(
                  "flex w-full cursor-pointer flex-col items-start gap-0.5 border px-3 py-2.5 text-left transition-colors",
                  usable && !selected && "border-rule-strong hover:border-ink hover:bg-accent-soft",
                  selected && "border-accent bg-accent text-ink-inverse",
                  !usable && "cursor-not-allowed border-rule bg-panel"
                )}
              >
                <span className={cn("tabular text-[0.95rem]", !usable && "text-ink-faint line-through")}>
                  {displayTime(s.time)}
                </span>
                <span
                  className={cn(
                    "text-[0.7rem] tracking-wide uppercase",
                    selected && "text-ink-inverse",
                    !selected && s.state === "available" && "text-accent-ink",
                    !selected && s.state === "full" && "text-status-full",
                    !selected && (s.state === "past" || s.state === "blocked") && "text-status-past"
                  )}
                >
                  {s.stateLabel}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-xs text-ink-muted">
        Pemesanan paling cepat {CLIENT.booking.minLeadHours} jam dari sekarang.
        Jam yang sudah lewat dan yang sudah terisi tidak bisa dipilih.
      </p>
    </Frame>
  );
}

function Frame({ children, error }: { children: React.ReactNode; error?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium tracking-wide text-ink-muted uppercase">
        Jam servis <span aria-hidden="true">*</span>
      </p>
      <div className="border border-rule bg-surface p-4">{children}</div>
      {error && (
        <p role="alert" className="text-xs text-status-full">
          {error}
        </p>
      )}
    </div>
  );
}
