"use client";

/* Lenis hanya di desktop.
   Dimatikan di tablet dan HP, dimatikan di halaman admin, dan dihentikan
   sementara saat ada kalender, dropdown, modal, atau menu yang terbuka. */

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useOverlayLock } from "@/components/providers/overlay-lock";

const DESKTOP_QUERY = "(min-width: 1024px) and (pointer: fine)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export function LenisProvider() {
  const pathname = usePathname();
  const { isLocked } = useOverlayLock();
  const [enabled, setEnabled] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const reduced = window.matchMedia(REDUCED_QUERY);
    const update = () => setEnabled(desktop.matches && !reduced.matches);
    update();
    desktop.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  const active = enabled && !pathname.startsWith("/admin");

  useEffect(() => {
    if (!active) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      touchMultiplier: 0,
    });
    lenisRef.current = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [active]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isLocked) lenis.stop();
    else lenis.start();
  }, [isLocked]);

  /* Setelah pindah halaman, kembalikan posisi gulir ke atas. */
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [pathname]);

  return null;
}
