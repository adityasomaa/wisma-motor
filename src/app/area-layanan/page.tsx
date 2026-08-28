import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CLIENT, IS_MOBILE_MODE, hasServiceAreas } from "@/config/client.config";
import { Container, Section } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { AskInstead, NotFilled } from "@/components/ui/not-filled";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { ActionLink } from "@/components/ui/action-link";

export const metadata: Metadata = {
  title: `Area Layanan Bengkel Panggilan di ${CLIENT.city}`,
  description: `Daftar area yang dilayani ${CLIENT.name}. Montir datang ke lokasi Anda di ${CLIENT.city} dan sekitarnya.`,
  alternates: { canonical: "/area-layanan" },
};

export default function AreaLayananPage() {
  // Halaman ini hanya ada pada mode panggilan. Pada mode bengkel, rute ini
  // sengaja tidak bisa diakses supaya tidak ada halaman yatim yang tertinggal.
  if (!IS_MOBILE_MODE) notFound();

  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Area Layanan"
            headline={`Area yang bisa didatangi di ${CLIENT.city}`}
            description="Montir datang ke lokasi Anda. Pastikan area Anda ada di daftar sebelum mengatur jadwal, supaya tidak menunggu sia-sia."
            cta={{ href: "/booking", text: "Ajukan jadwal servis" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Reveal className="border border-rule bg-surface">
            <Image
              src="/graphics/map-placeholder.svg"
              alt=""
              width={900}
              height={520}
              aria-hidden="true"
              className="h-auto w-full"
            />
            <div className="border-t border-rule px-5 py-5">
              <p className="text-sm text-ink-muted">
                Gambar di atas ilustrasi, bukan peta jangkauan sebenarnya.
              </p>
            </div>
          </Reveal>

          <Reveal delay={80} className="flex flex-col gap-8">
            <div className="border-t border-rule pt-6">
              <h2 className="eyebrow">Daftar area</h2>
              <div className="mt-4">
                {hasServiceAreas ? (
                  <ul className="flex flex-wrap gap-2">
                    {CLIENT.serviceAreas.map((a) => (
                      <li
                        key={a}
                        className="border border-rule bg-panel px-3 py-1.5 text-sm"
                      >
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex flex-col items-start gap-3">
                    <NotFilled>Daftar area belum diisi</NotFilled>
                    <p className="text-sm text-ink-muted">
                      Selama daftar ini kosong, jangkauan dipastikan lewat WhatsApp
                      lebih dulu.
                    </p>
                    <WhatsAppLink label="Tanya jangkauan area" variant="quiet" />
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-rule pt-6">
              <h2 className="eyebrow">Kalau area Anda tidak ada di daftar</h2>
              <p className="mt-4 text-[0.95rem] text-ink-muted">
                Form booking akan memberi tahu sejak awal, sebelum Anda mengisi
                sampai akhir. Kalau begitu, tanyakan langsung, mungkin ada jadwal
                khusus yang bisa diatur.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>

      <Section labelledBy="panggilan-title" className="bg-panel">
        <SectionHeader
          label="Cara kerja"
          headline="Yang perlu disiapkan sebelum montir datang"
          description="Beberapa pekerjaan tetap perlu peralatan yang hanya ada di bengkel. Menyampaikan gejalanya lebih dulu membantu memastikan sejak awal."
          cta={{ href: "/booking", text: "Isi keluhan sekarang" }}
          align="between"
        />
        <div id="panggilan-title" className="sr-only">
          Cara kerja layanan panggilan
        </div>

        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2">
          <AskInstead question="Ruang untuk bekerja">
            <p>
              Montir butuh ruang di sekitar mobil dan permukaan yang rata. Sebutkan
              kalau lokasi Anda berupa basement atau gang sempit.
            </p>
            <ActionLink href="/booking">Buka halaman booking</ActionLink>
          </AskInstead>

          <AskInstead question="Pekerjaan yang tidak bisa di lokasi">
            <p>
              Sebagian pekerjaan membutuhkan alat besar. Sampaikan gejalanya lebih
              dulu supaya bisa dipastikan sebelum montir berangkat.
            </p>
            <WhatsAppLink label="Tanya dari halaman area layanan" variant="quiet" />
          </AskInstead>
        </div>
      </Section>
    </>
  );
}
