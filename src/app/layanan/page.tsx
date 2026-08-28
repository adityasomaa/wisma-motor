import type { Metadata } from "next";
import Image from "next/image";
import { CLIENT } from "@/config/client.config";
import { SERVICE_CATEGORIES } from "@/data/catalog";
import { Container, Section } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { ActionLink } from "@/components/ui/action-link";
import { AskInstead, NotFilled } from "@/components/ui/not-filled";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: `Layanan Servis Mobil di ${CLIENT.city}`,
  description: `Daftar layanan ${CLIENT.name}: servis berkala, mesin, kaki-kaki, rem, AC, kelistrikan, dan bodi, lengkap dengan gejala yang biasanya mengarah ke tiap kelompok.`,
  alternates: { canonical: "/layanan" },
};

export default function LayananPage() {
  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Layanan"
            headline="Pekerjaan yang ditangani"
            description="Dikelompokkan per bagian mobil dan disertai gejala yang biasanya mengarah ke sana, supaya Anda bisa mengenali masalahnya sendiri sebelum bertanya."
            cta={{ href: "/booking", text: "Ajukan jadwal servis" }}
            align="between"
          />
        </Container>
      </header>

      {/* Daftar isi cepat */}
      <Container className="py-8 md:py-10">
        <nav aria-label="Daftar kategori layanan">
          <ul className="flex flex-wrap gap-2">
            {SERVICE_CATEGORIES.map((c) => (
              <li key={c.id}>
                <a
                  href={`#${c.id}`}
                  className="inline-block border border-rule-strong px-3 py-1.5 text-sm transition-colors hover:border-ink hover:bg-accent-soft"
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      {SERVICE_CATEGORIES.map((c, i) => (
        <section
          key={c.id}
          id={c.id}
          aria-labelledby={`${c.id}-title`}
          className="scroll-mt-24 border-t border-rule py-14 md:py-20"
        >
          <Container>
            <div
              className={cn(
                "grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-16",
                i % 2 === 1 && "lg:[&>*:first-child]:order-2"
              )}
            >
              <Reveal className="lg:sticky lg:top-28">
                <Image
                  src={`/graphics/${c.graphic}`}
                  alt=""
                  width={440}
                  height={300}
                  aria-hidden="true"
                  className="h-auto w-full border border-rule"
                />
                <div className="mt-6 flex items-baseline gap-4">
                  <span className="eyebrow tabular">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 id={`${c.id}-title`} className="h-sub">
                    {c.name}
                  </h2>
                </div>
                <p className="prose-lead mt-4 text-[0.95rem]">{c.summary}</p>
                <div className="mt-6">
                  <ActionLink href={`/booking?layanan=${c.id}`} variant="outline">
                    Booking untuk {c.name.toLowerCase()}
                  </ActionLink>
                </div>
              </Reveal>

              <Reveal delay={80} className="flex flex-col gap-10">
                <div>
                  <h3 className="eyebrow">Gejala yang biasanya mengarah ke sini</h3>
                  <ul className="mt-4 flex flex-col divide-y divide-rule border-y border-rule">
                    {c.symptoms.map((s) => (
                      <li key={s} className="flex gap-3 py-3 text-[0.95rem]">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 bg-accent-ink" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="eyebrow">Pekerjaan yang termasuk</h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {c.items.map((it) => (
                      <li
                        key={it.name}
                        className="border border-rule bg-surface px-3 py-1.5 text-sm text-ink-muted"
                      >
                        {it.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>
      ))}

      {/* Hal yang belum bisa dipastikan lewat website */}
      <Section labelledBy="belum-title" className="bg-panel">
        <SectionHeader
          label="Sebelum booking"
          headline="Hal yang perlu ditanyakan langsung"
          description="Beberapa hal berikut sengaja tidak ditulis di sini karena belum dikonfirmasi pemilik bengkel. Tanyakan lewat WhatsApp supaya jawabannya pasti."
          cta={{ whatsapp: "Tanya lewat WhatsApp" }}
          align="between"
        />
        <div id="belum-title" className="sr-only">
          Hal yang perlu ditanyakan langsung
        </div>

        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          <AskInstead question="Apakah merek dan tipe mobil saya bisa ditangani?">
            {CLIENT.unverified.brandsHandled.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {CLIENT.unverified.brandsHandled.map((b) => (
                  <li key={b} className="border border-rule bg-panel px-2.5 py-1 text-xs">
                    {b}
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <NotFilled>Daftar merek belum diisi</NotFilled>
                <WhatsAppLink label="Tanya merek dan tipe mobil" variant="quiet" />
              </>
            )}
          </AskInstead>

          <AskInstead question="Bagaimana ketentuan garansi servis dan sparepart?">
            {CLIENT.unverified.warranty ? (
              <p>{CLIENT.unverified.warranty}</p>
            ) : (
              <>
                <NotFilled>Ketentuan garansi belum diisi</NotFilled>
                <WhatsAppLink label="Tanya ketentuan garansi" variant="quiet" />
              </>
            )}
          </AskInstead>

          <AskInstead question="Berapa biaya dan berapa lama pengerjaannya?">
            <p>
              Keduanya baru bisa dipastikan setelah kondisi mobil diperiksa. Situs
              ini tidak menampilkan harga maupun perkiraan waktu.
            </p>
            <WhatsAppLink label="Tanya biaya dan waktu pengerjaan" variant="quiet" />
          </AskInstead>
        </div>
      </Section>
    </>
  );
}
