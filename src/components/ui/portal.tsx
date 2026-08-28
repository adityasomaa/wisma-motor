"use client";

import { createPortal } from "react-dom";
import { useIsClient } from "@/lib/clock";

/** Render ke <body>. Dipakai kalender, dropdown, dan modal supaya tidak
    terpotong oleh parent yang punya overflow hidden. */
export function Portal({ children }: { children: React.ReactNode }) {
  const isClient = useIsClient();
  if (!isClient) return null;
  return createPortal(children, document.body);
}
