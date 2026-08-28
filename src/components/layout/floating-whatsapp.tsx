"use client";

/* Tombol WhatsApp melayang di layar kecil.
   Tidak boleh menutupi tombol terakhir di halaman, dan tidak boleh menelan
   klik. Ruang bawah disediakan lewat kelas .pb-fab-safe di konten halaman. */

import { usePathname } from "next/navigation";
import { useOverlayLock } from "@/components/providers/overlay-lock";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { cn } from "@/lib/cn";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { isLocked } = useOverlayLock();

  // Di halaman admin tidak perlu, dan sembunyikan saat ada lapisan terbuka
  // supaya tidak menutupi kalender, modal, atau menu.
  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed right-4 bottom-4 z-(--z-fab) transition-opacity duration-200 lg:hidden",
        isLocked ? "opacity-0" : "opacity-100"
      )}
      aria-hidden={isLocked}
    >
      <div className={cn(isLocked ? "pointer-events-none" : "pointer-events-auto")}>
        <WhatsAppLink label="Tombol WhatsApp melayang" variant="fab">
          WhatsApp
        </WhatsAppLink>
      </div>
    </div>
  );
}
