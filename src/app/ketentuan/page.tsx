import type { Metadata } from "next";
import { CLIENT } from "@/config/client.config";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { NotFilled } from "@/components/ui/not-filled";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description: `Ketentuan penggunaan situs ${CLIENT.name}: status permintaan booking, ketentuan garansi dan pembayaran, serta batas tanggung jawab isi situs.`,
  alternates: { canonical: "/ketentuan" },
};

export default function KetentuanPage() {
  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Ketentuan Layanan"
            headline="Ketentuan penggunaan situs ini"
            description="Halaman ini menjelaskan status permintaan booking dan hal-hal yang ketentuannya ditetapkan langsung oleh pemilik bengkel."
            cta={{ href: "/privasi", text: "Baca Kebijakan Privasi" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <article className="flex max-w-2xl flex-col gap-10 text-[0.95rem] leading-relaxed">
          <Item title="Status permintaan booking">
            <p>
              Isian pada halaman booking adalah permintaan jadwal, bukan jadwal yang
              sudah pasti. Jadwal dianggap berlaku setelah dikonfirmasi pemilik
              bengkel, biasanya lewat WhatsApp.
            </p>
            <p>
              Pemilik bengkel dapat menyesuaikan atau menolak permintaan, misalnya
              karena antrean, ketersediaan sparepart, atau hari libur.
            </p>
          </Item>

          <Item title="Isi situs">
            <p>
              Daftar layanan dan gejala di situs ini bersifat umum dan dimaksudkan
              untuk membantu pemilik kendaraan menjelaskan keluhannya. Isi tersebut
              bukan hasil pemeriksaan dan bukan penentuan kerusakan.
            </p>
            <p>
              Situs ini tidak mencantumkan harga jasa maupun sparepart, tidak
              menjanjikan lama pengerjaan, dan tidak menyatakan merek atau tipe
              kendaraan tertentu pasti dapat ditangani. Semua itu dipastikan langsung
              oleh bengkel.
            </p>
          </Item>

          <Item title="Garansi">
            {CLIENT.unverified.warranty ? (
              <p>{CLIENT.unverified.warranty}</p>
            ) : (
              <>
                <p>
                  Ketentuan garansi servis dan sparepart ditetapkan oleh pemilik
                  bengkel dan akan dicantumkan di sini setelah disampaikan secara
                  tertulis. Selama bagian ini masih kosong, situs ini tidak
                  menyatakan ada atau tidaknya garansi.
                </p>
                <p className="flex flex-wrap items-center gap-2">
                  <NotFilled>Ketentuan garansi belum diisi</NotFilled>
                </p>
              </>
            )}
          </Item>

          <Item title="Pembayaran">
            <p>
              Situs ini tidak memproses pembayaran dan tidak meminta data pembayaran
              apa pun. Cara pembayaran, uang muka, dan penyelesaian tagihan
              ditetapkan oleh pemilik bengkel dan diurus langsung di bengkel atau
              lewat WhatsApp.
            </p>
            {CLIENT.unverified.paymentMethods.length > 0 ? (
              <p>
                Metode yang diterima: {CLIENT.unverified.paymentMethods.join(", ")}.
              </p>
            ) : (
              <p className="flex flex-wrap items-center gap-2">
                <NotFilled>Metode pembayaran belum diisi</NotFilled>
              </p>
            )}
          </Item>

          <Item title="Pembatalan dan perubahan jadwal">
            <p>
              Perubahan atau pembatalan jadwal disampaikan lewat WhatsApp ke bengkel.
              Ketentuan mengenai pembatalan ditetapkan oleh pemilik bengkel.
            </p>
          </Item>

          <Item title="Penggunaan yang wajar">
            <p>
              Form booking disediakan untuk permintaan servis yang sungguh-sungguh.
              Pengiriman berulang, isian palsu, atau upaya otomatis dapat ditolak.
            </p>
          </Item>

          <Item title="Perubahan ketentuan">
            <p>
              Ketentuan pada halaman ini dapat diperbarui, terutama saat bagian yang
              masih kosong sudah diisi pemilik bengkel. Versi yang berlaku adalah
              yang tertera di halaman ini.
            </p>
          </Item>
        </article>
      </Container>
    </>
  );
}

function Item({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-t border-rule pt-6">
      <h2 className="text-lg font-medium tracking-tight">{title}</h2>
      <div className="flex flex-col gap-3 text-ink-muted">{children}</div>
    </section>
  );
}
