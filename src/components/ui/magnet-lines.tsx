"use client";

/* Diadaptasi dari komponen "magnet-lines" milik componentry.dev
   (https://componentry.dev/docs/components/magnet-lines).

   Konsepnya dipertahankan karena cocok dengan bahasa visual situs ini: garis
   diagnostik yang menunjuk arah. Implementasinya ditulis ulang seluruhnya:

     - Versi asli memasang satu listener mousemove dan satu useState PER GARIS.
       Pada kisi 9x9 itu berarti 81 listener dan 81 render ulang setiap kali
       kursor bergerak. Di sini hanya ada satu listener di container, sudutnya
       ditulis langsung ke DOM lewat CSS custom property, jadi tidak ada render
       ulang React sama sekali.
     - Dimatikan pada perangkat sentuh dan saat prefers-reduced-motion aktif. */

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

interface Props {
  rows?: number;
  columns?: number;
  className?: string;
  baseAngle?: number;
}

export function MagnetLines({
  rows = 5,
  columns = 22,
  className,
  baseAngle = -90,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const lines = Array.from(
      container.querySelectorAll<HTMLElement>("[data-line]")
    );
    let frame = 0;
    let pointer = { x: 0, y: 0 };

    const apply = () => {
      frame = 0;
      for (const line of lines) {
        const r = line.getBoundingClientRect();
        const dx = pointer.x - (r.left + r.width / 2);
        const dy = pointer.y - (r.top + r.height / 2);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        line.style.setProperty("--angle", `${angle.toFixed(1)}deg`);
      }
    };

    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(apply);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("grid w-full place-items-center gap-y-3", className)}
      style={{
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {Array.from({ length: rows * columns }).map((_, i) => (
        <span
          key={i}
          data-line
          className="block h-6 w-px bg-rule-strong transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            ["--angle" as string]: `${baseAngle}deg`,
            transform: "rotate(var(--angle))",
          }}
        />
      ))}
    </div>
  );
}
