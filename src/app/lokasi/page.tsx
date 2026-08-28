import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  CLIENT,
  IS_WORKSHOP_MODE,
  hasAddress,
  hasHours,
  hasMapEmbed,
} from "@/config/client.config";
import { Container, Section } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { AskInstead, NotFilled } from "@/components/ui/not-filled";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { ActionLink } from "@/components/ui/action-link";
import { DAY_LABEL, DAY_ORDER, displayTime } from "@/lib/time";

export const metadata: Metadata = {
  title: `Lokasi Bengkel di ${CLIENT.city}`,
  description: `Alamat, peta, dan patokan jalan menuju ${CLIENT.name} di ${CLIENT.city}, ${CLIENT.region}.`,
  alternates: { canonical: "/lokasi" },
};

export default function LokasiPage() {
  // Halaman ini hanya ada pada mode bengkel. Pada mode panggilan, alamatnya
  // adalah alamat pelanggan, jadi rute ini sengaja tidak bisa diakses.
  if (!IS_WORKSHOP_MODE) notFound();

  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Lokasi"
            headline="Alamat dan patokan jalan"
            description={`Lokasi bengkel di ${CLIENT.city}. Kalau mobil sedang bermasalah, arah yang jelas lebih berguna daripada apa pun.`}
            cta={{ href: "/booking", text: "Ajukan jadwal servis" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal className="border border-rule bg-surface">
            {hasMapEmbed ? (
              <iframe
                src={CLIENT.address.mapEmbedUrl}
                title={`Peta lokasi ${CLIENT.name}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="aspect-[16/11] w-full border-0"
              />
            ) : (
              <div>
                <Image
                  src="/graphics/map-placeholder.svg"
                  alt=""
                  width={900}
                  height={520}
                  aria-hidden="true"
                  className="h-auto w-full"
                />
                <div className="border-t border-rule px-5 py-5">
                  <NotFilled>Peta belum diisi</NotFilled>
                  <p className="mt-3 text-sm text-ink-muted">
                    Gambar di atas ilustrasi, bukan peta lokasi sebenarnya. Peta akan
                    dipasang setelah tautan lokasi dikonfirmasi.
                  </p>
                  <div className="mt-4">
                    <WhatsAppLink label="Tanya lokasi bengkel" variant="quiet" />
                  </div>
                </div>
              </div>
            )}
          </Reveal>

          <Reveal delay={80} className="flex flex-col gap-8">
            <Block label="Alamat">
              {hasAddress ? (
                <>
                  <address className="text-[0.95rem] not-italic">
                    {CLIENT.address.street}
                    <br />
                    {CLIENT.address.district} {CLIENT.address.postalCode}
                    <br />
                    {CLIENT.city}, {CLIENT.region}
                  </address>
                  {CLIENT.address.mapsUrl && (
                    <a
                      href={CLIENT.address.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm text-accent-ink underline underline-offset-4 hover:text-ink"
                    >
                      Buka di Google Maps
                    </a>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <NotFilled>Alamat belum diisi</NotFilled>
                  <WhatsAppLink label="Tanya alamat bengkel" variant="quiet" />
                </div>
              )}
            </Block>

            <Block label="Patokan jalan">
              {CLIENT.address.landmarks.length > 0 ? (
                <ul className="flex flex-col divide-y divide-rule border-y border-rule">
                  {CLIENT.address.landmarks.map((l) => (
                    <li key={l} className="flex gap-3 py-3 text-[0.95rem]">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 bg-accent-ink" />
                      {l}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="flex flex-col items-start gap-3">
                  <NotFilled>Patokan jalan belum diisi</NotFilled>
                  <p className="text-sm text-ink-muted">
                    Patokan akan ditulis persis seperti yang disebutkan pemilik bengkel.
                  </p>
                </div>
              )}
            </Block>

            <Block label="Jam operasional">
              {hasHours ? (
                <dl className="flex flex-col text-[0.95rem]">
                  {DAY_ORDER.map((d) => {
                    const h = CLIENT.hours[d];
                    return (
                      <div
                        key={d}
                        className="flex justify-between gap-6 border-b border-rule py-2 last:border-b-0"
                      >
                        <dt>{DAY_LABEL[d]}</dt>
                        <dd className="tabular text-ink-muted">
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
            </Block>
          </Reveal>
        </div>
      </Container>

      <Section labelledBy="datang-title" className="bg-panel">
        <SectionHeader
          label="Sebelum datang"
          headline="Dua hal yang mempercepat urusan di lokasi"
          description="Menyampaikan keluhan lebih dulu membuat antrean bergerak lebih cepat, untuk Anda maupun pemilik mobil lain."
          cta={{ href: "/booking", text: "Isi keluhan sekarang" }}
          align="between"
        />
        <div id="datang-title" className="sr-only">
          Sebelum datang
        </div>

        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
          <AskInstead question="Ajukan jadwal lebih dulu">
            <p>
              Isian booking sudah memuat merek, tipe, tahun, dan gejala, jadi montir
              bisa menyiapkan pemeriksaan sebelum mobil tiba.
            </p>
            <ActionLink href="/booking">Buka halaman booking</ActionLink>
          </AskInstead>

          <AskInstead question="Kalau mobil tidak bisa jalan">
            <p>
              Sampaikan kondisinya lewat WhatsApp lebih dulu supaya bisa dibicarakan
              langkah yang paling masuk akal.
            </p>
            <WhatsAppLink label="Chat dari halaman lokasi" variant="quiet" />
          </AskInstead>
        </div>
      </Section>
    </>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-rule pt-6">
      <h2 className="eyebrow">{label}</h2>
      <div className="mt-4">{children}</div>
    </div>
  );
}
