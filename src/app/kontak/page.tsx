import type { Metadata } from "next";
import {
  CLIENT,
  IS_MOBILE_MODE,
  PLACE_PAGE,
  hasAddress,
  hasHours,
  hasWhatsApp,
} from "@/config/client.config";
import { Container, Section } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { AskInstead, NotFilled } from "@/components/ui/not-filled";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { ActionLink } from "@/components/ui/action-link";
import { DAY_LABEL, DAY_ORDER, displayTime } from "@/lib/time";

export const metadata: Metadata = {
  title: "Kontak",
  description: `Cara menghubungi ${CLIENT.name} di ${CLIENT.city}. Untuk pertanyaan tentang servis, gunakan WhatsApp atau ajukan jadwal lewat halaman booking.`,
  alternates: { canonical: "/kontak" },
};

export default function KontakPage() {
  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Kontak"
            headline="Cara menghubungi bengkel"
            description="Untuk urusan jadwal servis, halaman booking lebih cepat karena keluhannya sudah tersusun. Untuk pertanyaan lain, WhatsApp saja."
            cta={{ href: "/booking", text: "Ajukan jadwal servis" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <Reveal className="flex flex-col gap-4 border-t border-rule pt-6">
            <h2 className="eyebrow">WhatsApp</h2>
            {hasWhatsApp ? (
              <p className="text-[0.95rem]">
                {CLIENT.contact.whatsappDisplay || `+${CLIENT.contact.whatsapp}`}
              </p>
            ) : (
              <NotFilled className="w-fit">Nomor WhatsApp belum diisi</NotFilled>
            )}
            <p className="text-sm text-ink-muted">
              Pesan dari situs ini otomatis menyertakan halaman asalnya, jadi tidak
              perlu menjelaskan dari mana Anda datang.
            </p>
            <div className="mt-1">
              <WhatsAppLink label="Chat dari halaman kontak" variant="outline" />
            </div>
          </Reveal>

          <Reveal delay={70} className="flex flex-col gap-4 border-t border-rule pt-6">
            <h2 className="eyebrow">{IS_MOBILE_MODE ? "Cara layanan" : "Alamat"}</h2>
            {IS_MOBILE_MODE ? (
              <p className="text-[0.95rem]">Montir datang ke lokasi Anda.</p>
            ) : hasAddress ? (
              <address className="text-[0.95rem] not-italic">
                {CLIENT.address.street}
                <br />
                {CLIENT.address.district} {CLIENT.address.postalCode}
                <br />
                {CLIENT.city}, {CLIENT.region}
              </address>
            ) : (
              <NotFilled className="w-fit">Alamat belum diisi</NotFilled>
            )}
            <div className="mt-1">
              <ActionLink href={PLACE_PAGE.href}>Buka {PLACE_PAGE.label}</ActionLink>
            </div>
          </Reveal>

          <Reveal delay={140} className="flex flex-col gap-4 border-t border-rule pt-6">
            <h2 className="eyebrow">Jam operasional</h2>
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
              <NotFilled className="w-fit">Jam operasional belum diisi</NotFilled>
            )}
          </Reveal>
        </div>
      </Container>

      <Section labelledBy="tanya-title" className="bg-panel">
        <SectionHeader
          label="Pertanyaan yang sering masuk"
          headline="Yang bisa dan belum bisa dijawab lewat situs ini"
          description="Situs ini sengaja tidak menuliskan hal yang belum dikonfirmasi pemilik bengkel. Yang berikut ini perlu ditanyakan langsung."
          cta={{ whatsapp: "Tanya lewat WhatsApp" }}
          align="between"
        />
        <div id="tanya-title" className="sr-only">
          Pertanyaan yang sering masuk
        </div>

        <div className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 lg:grid-cols-3">
          <AskInstead question="Berapa biayanya?">
            <p>
              Belum bisa ditulis di sini. Biaya dibicarakan setelah kondisi mobil
              diperiksa.
            </p>
            <WhatsAppLink label="Tanya biaya" variant="quiet" />
          </AskInstead>

          <AskInstead question="Berapa lama pengerjaannya?">
            <p>
              Tergantung temuan saat pemeriksaan. Situs ini tidak menjanjikan durasi
              apa pun.
            </p>
            <WhatsAppLink label="Tanya lama pengerjaan" variant="quiet" />
          </AskInstead>

          <AskInstead question="Bagaimana cara pembayarannya?">
            {CLIENT.unverified.paymentMethods.length > 0 ? (
              <ul className="flex flex-wrap gap-2">
                {CLIENT.unverified.paymentMethods.map((m) => (
                  <li key={m} className="border border-rule bg-panel px-2.5 py-1 text-xs">
                    {m}
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <NotFilled>Metode pembayaran belum diisi</NotFilled>
                <p>Situs ini tidak memproses pembayaran apa pun.</p>
                <WhatsAppLink label="Tanya metode pembayaran" variant="quiet" />
              </>
            )}
          </AskInstead>
        </div>
      </Section>
    </>
  );
}
