import { PLACE_PAGE } from "@/config/client.config";
import { Container } from "@/components/ui/container";
import { ActionLink } from "@/components/ui/action-link";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60svh] flex-col justify-center py-20">
      <p className="eyebrow">Halaman tidak ditemukan</p>
      <h1 className="h-section mt-4">Alamat ini tidak ada di situs</h1>
      <p className="prose-lead mt-5 text-[0.95rem]">
        Halaman yang Anda tuju mungkin sudah dipindahkan, atau tidak berlaku untuk
        cara layanan bengkel ini.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <ActionLink href="/" variant="outline">
          Kembali ke beranda
        </ActionLink>
        <ActionLink href="/booking">Ajukan jadwal servis</ActionLink>
        <ActionLink href={PLACE_PAGE.href}>{PLACE_PAGE.label}</ActionLink>
      </div>
      <div className="mt-6">
        <WhatsAppLink label="Chat dari halaman tidak ditemukan" variant="quiet" />
      </div>
    </Container>
  );
}
