import type { Metadata } from "next";
import { Suspense } from "react";
import { CLIENT, IS_MOBILE_MODE } from "@/config/client.config";
import { BookingForm } from "@/components/booking/booking-form";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: `Booking Servis Mobil di ${CLIENT.city}`,
  description: `Ajukan jadwal servis mobil di ${CLIENT.name}. Isi keluhan, merek dan tipe mobil, lalu pilih waktunya. Ringkasannya terkirim rapi ke WhatsApp.`,
  alternates: { canonical: "/booking" },
};

export default function BookingPage() {
  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Booking Servis"
            headline="Ajukan jadwal servis"
            description={
              IS_MOBILE_MODE
                ? "Isi kondisi mobil, alamat, dan waktu kedatangan. Ringkasannya langsung tersusun rapi untuk dikirim ke WhatsApp."
                : "Isi kondisi mobil dan pilih waktunya. Ringkasannya langsung tersusun rapi untuk dikirim ke WhatsApp, jadi montir tidak perlu bertanya ulang."
            }
            cta={{ href: "/layanan", text: "Belum yakin layanannya" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <div className="max-w-3xl">
          <Suspense
            fallback={
              <p className="text-sm text-ink-muted">Menyiapkan form booking.</p>
            }
          >
            <BookingForm />
          </Suspense>
        </div>
      </Container>
    </>
  );
}
