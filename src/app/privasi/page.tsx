import type { Metadata } from "next";
import { CLIENT, hasWhatsApp } from "@/config/client.config";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { NotFilled } from "@/components/ui/not-filled";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: `Kebijakan privasi situs ${CLIENT.name}: data apa yang dikumpulkan lewat form booking, bagaimana disimpan, dan ke mana dikirim.`,
  alternates: { canonical: "/privasi" },
};

export default function PrivasiPage() {
  return (
    <>
      <header className="border-b border-rule pt-14 pb-16 md:pt-20 md:pb-24">
        <Container>
          <SectionHeader
            as="h1"
            size="display"
            label="Kebijakan Privasi"
            headline="Data apa yang dikumpulkan situs ini"
            description="Halaman ini menjelaskan data yang masuk lewat form booking, tempat penyimpanannya, dan ke mana data itu dikirim."
            cta={{ href: "/ketentuan", text: "Baca Ketentuan Layanan" }}
            align="between"
          />
        </Container>
      </header>

      <Container className="py-14 md:py-20">
        <article className="flex max-w-2xl flex-col gap-10 text-[0.95rem] leading-relaxed">
          <Item title="Data yang dikumpulkan">
            <p>
              Form booking meminta nama, nomor WhatsApp, merek dan tipe mobil, tahun
              kendaraan, jenis layanan, gejala yang dicentang, keluhan, serta tanggal
              dan waktu yang dipilih. Pada mode layanan panggilan, form juga meminta
              alamat dan area.
            </p>
            <p>
              Situs ini tidak meminta data kartu, rekening, atau identitas
              kependudukan, dan tidak memproses pembayaran.
            </p>
          </Item>

          <Item title="Tempat data disimpan">
            <p>
              Situs ini belum memakai database. Isian booking disimpan di penyimpanan
              browser Anda sendiri agar alur pemesanan bisa dicoba dari awal sampai
              akhir. Data itu tidak terkirim ke server kami dan tidak terlihat dari
              perangkat lain.
            </p>
            <p>
              Isian dikirim ke server hanya untuk diperiksa kelengkapannya, lalu
              dibuang. Server tidak menyimpannya.
            </p>
          </Item>

          <Item title="Pengiriman ke WhatsApp">
            <p>
              Ringkasan booking dikirim ke bengkel lewat WhatsApp atas tindakan Anda
              sendiri, saat menekan tombol kirim. Setelah pesan berpindah ke
              WhatsApp, isinya tunduk pada kebijakan privasi WhatsApp dan pengelolaan
              pesan oleh pemilik bengkel.
            </p>
          </Item>

          <Item title="Cookie dan penyimpanan browser">
            <p>
              Situs ini tidak memakai cookie iklan dan tidak memasang pelacak pihak
              ketiga. Yang dipakai hanya penyimpanan browser untuk menyimpan pilihan
              persetujuan Anda dan data booking percobaan.
            </p>
            <p>
              Kalau Anda menolak lewat banner persetujuan, data booking tidak ditulis
              ke penyimpanan browser dan hilang saat tab ditutup. Data yang terlanjur
              tersimpan akan dihapus.
            </p>
          </Item>

          <Item title="Menghapus data Anda">
            <p>
              Karena data hanya ada di browser Anda, membersihkan data situs lewat
              pengaturan browser akan menghapusnya seluruhnya. Untuk pesan yang sudah
              terkirim ke WhatsApp, penghapusan diminta langsung ke pemilik bengkel.
            </p>
          </Item>

          <Item title="Perubahan halaman ini">
            <p>
              Isi halaman ini dapat berubah ketika situs mulai memakai database atau
              layanan lain. Perubahan akan ditulis di halaman ini.
            </p>
          </Item>

          <Item title="Kontak">
            {hasWhatsApp ? (
              <p>
                Pertanyaan tentang data dapat disampaikan ke{" "}
                {CLIENT.contact.whatsappDisplay || `+${CLIENT.contact.whatsapp}`}.
              </p>
            ) : (
              <p className="flex flex-wrap items-center gap-2">
                Kontak resmi belum dicantumkan.
                <NotFilled>Nomor WhatsApp belum diisi</NotFilled>
              </p>
            )}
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
