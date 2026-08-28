"use client";

/* Menghitung berapa lapisan yang sedang terbuka (menu mobile, kalender, modal).
   Dipakai untuk mematikan Lenis dan mengunci scroll body selama ada yang
   terbuka, lalu mengembalikannya setelah semuanya tertutup. */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface OverlayLockValue {
  openCount: number;
  isLocked: boolean;
  acquire: () => void;
  release: () => void;
}

const Ctx = createContext<OverlayLockValue>({
  openCount: 0,
  isLocked: false,
  acquire: () => {},
  release: () => {},
});

export function OverlayLockProvider({ children }: { children: React.ReactNode }) {
  const [openCount, setOpenCount] = useState(0);

  const acquire = useCallback(() => setOpenCount((c) => c + 1), []);
  const release = useCallback(() => setOpenCount((c) => Math.max(0, c - 1)), []);

  const value = useMemo(
    () => ({ openCount, isLocked: openCount > 0, acquire, release }),
    [openCount, acquire, release]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useOverlayLock = () => useContext(Ctx);

/** Tahan kunci selama `active` bernilai true. */
export function useHoldOverlayLock(active: boolean) {
  const { acquire, release } = useOverlayLock();
  useEffect(() => {
    if (!active) return;
    acquire();
    return release;
  }, [active, acquire, release]);
}

/** Kunci scroll halaman selama `active`. Dipakai menu mobile dan modal saja,
    tidak untuk kalender atau dropdown yang ikut bergerak saat halaman digulir. */
export function useBodyScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    const prevPad = document.body.style.paddingRight;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = prev;
      document.body.style.paddingRight = prevPad;
    };
  }, [active]);
}
