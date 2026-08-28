import type { Metadata } from "next";
import Image from "next/image";
import {
  CLIENT,
  IS_MOBILE_MODE,
  PLACE_PAGE,
  hasAddress,
  hasHours,
  hasMapEmbed,
  hasServiceAreas,
} from "@/config/client.config";
import { Hero } from "@/components/sections/hero";
import { ServiceList } from "@/components/sections/service-list";
import { SectionHeader } from "@/components/ui/section-header";
import { Section } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { NotFilled } from "@/components/ui/not-filled";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { MagnetLines } from "@/components/ui/magnet-lines";
import { DAY_LABEL, DAY_ORDER, displayTime } from "@/lib/time";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const BOOKING_STEPS = [
  {
    t: "Sebutkan mobilnya",
    d: "Merek, tipe, dan tahun. Supaya sparepart yang perlu disiapkan sudah jelas sejak awal.",
  },
  {
    t: "Centang gejalanya",
    d: "Pilihan gejala umum sudah disediakan, jadi tidak perlu bingung mulai menulis dari mana.",
  },
  {
    t: IS_MOBILE_MODE ? "Isi alamat dan waktu" : "Pilih tanggal dan jam",
    d: IS_MOBILE_MODE
      ? "Alamat lengkap dan rentang waktu kedatangan montir."
      : "Jam yang sudah terisi dan yang sudah lewat otomatis tidak bisa dipilih.",
  },
  {
    t: "Kirim lewat WhatsApp",
    d: "Semua isian tersusun rapi dalam satu pesan, jadi tidak perlu mengulang cerita.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* Kategori layanan */}
      <Section labelledBy="layanan-title">
        <SectionHeader
          label="01 / Layanan"
          headline="Kenali dulu bagian mana yang bermasalah"
          description="Pekerjaan dikelompokkan per bagian mobil, masing-masing disertai gejala yang biasanya mengarah ke sana."
          cta={{ href: "/layanan", text: "Lihat semua layanan" }}
          align="between"
        />
        <div id="layanan-title" className="sr-only">
          Kategori layanan
        </div>
        <ServiceList />
      </Section>

      {/* Blok booking singkat */}
      <Section labelledBy="booking-title" className="bg-panel">
        <SectionHeader
          label="02 / Booking Servis"
          headline="Sampaikan keluhannya sebelum datang"
          description="Satu halaman untuk menjelaskan kondisi mobil dan mengatur waktunya, supaya tidak bolak-balik bertanya lewat chat."
          cta={{ href: "/booking", text: "Buka halaman booking" }}
          align="between"
        />
        <div id="booking-title" className="sr-only">
          Cara booking
        </div>

        <ol className="mt-12 grid gap-px border border-rule bg-rule md:mt-16 md:grid-cols-2 lg:grid-cols-4">
          {BOOKING_STEPS.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 70} className="flex flex-col gap-3 bg-ground p-6 lg:p-8">
              <span className="eyebrow tabular">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-lg tracking-tight">{s.t}</h3>
              <p className="text-sm text-ink-muted">{s.d}</p>
            </Reveal>
          ))}
        </ol>

        <div className="mt-10 border border-rule bg-ground px-4 py-6">
          <MagnetLines rows={3} columns={24} />
        </div>

        <p className="mt-8 max-w-2xl text-sm text-ink-muted">
          Tidak ada pembayaran di situs ini. Perkiraan biaya dibicarakan setelah
          kondisi mobil diperiksa.
        </p>
      </Section>

      {/* Lokasi atau area */}
      <Section labelledBy="lokasi-title">
        <SectionHeader
          label={`03 / ${PLACE_PAGE.label}`}
          headline={
            IS_MOBILE_MODE ? "Area yang bisa didatangi" : "Alamat dan patokan jalan"
          }
          description={
            IS_MOBILE_MODE
              ? "Sebelum mengatur jadwal, pastikan lokasi Anda termasuk area yang dilayani."
              : "Mobil yang sedang bermasalah butuh arah yang jelas, bukan sekadar titik di peta."
          }
          cta={{ href: PLACE_PAGE.href, text: `Buka halaman ${PLACE_PAGE.label.toLowerCase()}` }}
          align="between"
        />
        <div id="lokasi-title" className="sr-only">
          {PLACE_PAGE.label}
        </div>

        <div className="mt-12 grid gap-8 md:mt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <Reveal className="border border-rule bg-surface">
            {hasMapEmbed ? (
              <iframe
                src={CLIENT.address.mapEmbedUrl}
                title={`Peta lokasi ${CLIENT.name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[16/10] w-full border-0"
              />
            ) : (
              <div className="relative">
                <Image
                  src="/graphics/map-placeholder.svg"
                  alt=""
                  width={900}
                  height={520}
                  aria-hidden="true"
                  className="h-auto w-full"
                />
                <div className="absolute inset-x-0 bottom-0 border-t border-rule bg-ground/95 px-5 py-4">
                  <NotFilled>Peta belum diisi</NotFilled>
                  <p className="mt-2 text-xs text-ink-muted">
                    Gambar ini ilustrasi, bukan peta lokasi sebenarnya.
                  </p>
                </div>
              </div>
            )}
          </Reveal>

          <Reveal delay={80} className="flex flex-col gap-6">
            <InfoBlock label={IS_MOBILE_MODE ? "Cara layanan" : "Alamat"}>
              {IS_MOBILE_MODE ? (
                <p className="text-sm text-ink-muted">
                  Montir datang ke lokasi Anda. Tidak ada kunjungan ke bengkel.
                </p>
              ) : hasAddress ? (
                <address className="text-sm not-italic text-ink-muted">
                  {CLIENT.address.street}
                  <br />
                  {CLIENT.address.district} {CLIENT.address.postalCode}
                  <br />
                  {CLIENT.city}, {CLIENT.region}
                </address>
              ) : (
                <NotFilled>Alamat belum diisi</NotFilled>
              )}
            </InfoBlock>

            <InfoBlock label={IS_MOBILE_MODE ? "Area layanan" : "Patokan jalan"}>
              {IS_MOBILE_MODE ? (
                hasServiceAreas ? (
                  <ul className="flex flex-wrap gap-2">
                    {CLIENT.serviceAreas.map((a) => (
                      <li key={a} className="border border-rule bg-panel px-2.5 py-1 text-xs">
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <NotFilled>Daftar area belum diisi</NotFilled>
                )
              ) : CLIENT.address.landmarks.length > 0 ? (
                <ul className="flex flex-col gap-1.5 text-sm text-ink-muted">
                  {CLIENT.address.landmarks.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : (
                <NotFilled>Patokan jalan belum diisi</NotFilled>
              )}
            </InfoBlock>

            <InfoBlock label="Jam operasional">
              {hasHours ? (
                <dl className="flex flex-col gap-1 text-sm text-ink-muted">
                  {DAY_ORDER.map((d) => {
                    const h = CLIENT.hours[d];
                    return (
                      <div key={d} className="flex justify-between gap-6 border-b border-rule py-1 last:border-b-0">
                        <dt>{DAY_LABEL[d]}</dt>
                        <dd className="tabular">
                          {h ? `${displayTime(h.open)} - ${displayTime(h.close)}` : "Tutup"}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <NotFilled>Jam operasional belum diisi</NotFilled>
                  <WhatsAppLink label="Tanya jam operasional" variant="quiet" />
                </div>
              )}
            </InfoBlock>
          </Reveal>
        </div>
      </Section>
    </>
  );
}

function InfoBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-rule pt-5">
      <p className="eyebrow">{label}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}
