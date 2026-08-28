"use client";

/* Sumber waktu untuk komponen.
   Memakai useSyncExternalStore, bukan setState di dalam useEffect, supaya:
     - tidak ada render berantai,
     - tidak ada beda antara hasil render di server dan di browser,
     - dan nilainya selalu dibaca ulang dari jam sistem, bukan dari akumulasi
       frame, jadi tetap benar setelah tab ditinggal lama lalu dibuka lagi. */

import { useCallback, useSyncExternalStore } from "react";
import { toISODate } from "@/lib/time";

const noopSubscribe = () => () => {};

/** true hanya setelah komponen berjalan di browser. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function makeTicker(intervalMs: number, read: () => number) {
  let cached = read();
  return {
    subscribe(onChange: () => void) {
      const tick = () => {
        const next = read();
        if (next !== cached) {
          cached = next;
          onChange();
        }
      };
      const id = window.setInterval(tick, intervalMs);
      document.addEventListener("visibilitychange", tick);
      window.addEventListener("focus", tick);
      return () => {
        window.clearInterval(id);
        document.removeEventListener("visibilitychange", tick);
        window.removeEventListener("focus", tick);
      };
    },
    get: () => cached,
  };
}

/* Dibulatkan ke menit supaya nilainya stabil di antara pembacaan. */
const minuteTicker = makeTicker(20_000, () => Math.floor(Date.now() / 60_000) * 60_000);
const dayTicker = makeTicker(60_000, () => Number(toISODate(new Date()).replace(/-/g, "")));

/** Waktu sekarang dalam milidetik, diperbarui tiap menit. 0 saat render di server. */
export function useNow(): number {
  const subscribe = useCallback(
    (cb: () => void) => minuteTicker.subscribe(cb),
    []
  );
  return useSyncExternalStore(subscribe, minuteTicker.get, () => 0);
}

/** Tanggal hari ini dalam bentuk "YYYY-MM-DD". String kosong saat render di server. */
export function useToday(): string {
  const subscribe = useCallback((cb: () => void) => dayTicker.subscribe(cb), []);
  const raw = useSyncExternalStore(subscribe, dayTicker.get, () => 0);
  if (!raw) return "";
  const s = String(raw);
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}
