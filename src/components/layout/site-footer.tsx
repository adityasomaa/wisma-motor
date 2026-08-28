"use client";

import { usePathname } from "next/navigation";
import {
  CLIENT,
  IS_MOBILE_MODE,
  PLACE_PAGE,
  hasAddress,
  hasHours,
  hasWhatsApp,
} from "@/config/client.config";
import { LEGAL, NAV } from "@/lib/nav";
import { TransitionLink } from "@/components/ui/transition-link";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { ActionLink } from "@/components/ui/action-link";
import { NotFilled } from "@/components/ui/not-filled";
import { DAY_LABEL, DAY_ORDER, displayTime } from "@/lib/time";

/* Kandidat tujuan CTA, berurutan. Yang dipakai adalah kandidat pertama yang
   BUKAN halaman yang sedang dibuka, jadi setiap halaman selalu berakhir dengan
   ajakan menuju halaman lain. */
const CTA_TARGETS = [
  {
    href: "/booking",
    headline: "Ajukan jadwal servis",
    description:
      "Isi keluhan dan pilih waktunya di satu halaman. Ringkasannya langsung terkirim rapi ke WhatsApp bengkel.",
    text: "Buka halaman booking",
  },
  {
    href: "/layanan",
    headline: "Kenali dulu masalahnya",
    description:
      "Daftar layanan dikelompokkan per bagian mobil, lengkap dengan gejala yang biasanya mengarah ke sana.",
    text: "Lihat daftar layanan",
  },
  {
    href: PLACE_PAGE.href,
    headline: IS_MOBILE_MODE ? "Cek jangkauan area" : "Lihat lokasi bengkel",
    description: IS_MOBILE_MODE
      ? "Pastikan area Anda termasuk yang bisa didatangi sebelum mengatur jadwal."
      : "Peta dan patokan jalan supaya tidak salah belok saat mobil sedang bermasalah.",
    text: PLACE_PAGE.label === "Lokasi" ? "Buka halaman lokasi" : "Buka area layanan",
  },
  {
    href: "/kontak",
    headline: "Tanya dulu sebelum datang",
    description:
      "Kalau keluhannya belum jelas, tanyakan lebih dulu supaya tidak bolak-balik.",
    text: "Buka halaman kontak",
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  const cta = CTA_TARGETS.find((t) => t.href !== pathname) ?? CTA_TARGETS[0];

  return (
    <footer className="mt-24 border-t border-rule bg-dark text-ink-inverse md:mt-32">
      {/* CTA. Setiap halaman berakhir di sini. */}
      <section className="mx-auto max-w-[1320px] px-5 py-16 md:px-8 md:py-24 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-20">
          <div className="flex flex-col gap-4">
            <p className="eyebrow" style={{ color: "var(--dark-muted)" }}>
              Langkah berikutnya
            </p>
            <h2 className="h-section">{cta.headline}</h2>
          </div>
          <div className="flex flex-col items-start gap-6 lg:max-w-md lg:shrink-0">
            <p
              className="prose-lead text-[0.95rem]"
              style={{ color: "var(--dark-muted)" }}
            >
              {cta.description}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <ActionLink
                href={cta.href}
                variant="outline"
                className="border-ink-inverse text-ink-inverse hover:bg-ink-inverse hover:text-ink"
              >
                {cta.text}
              </ActionLink>
              <WhatsAppLink label="Chat WhatsApp" variant="quiet" className="text-ink-inverse" />
            </div>
          </div>
        </div>
      </section>

      {/* Informasi */}
      <div className="border-t" style={{ borderColor: "var(--dark-rule)" }}>
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 md:grid-cols-2 md:px-8 lg:grid-cols-4 lg:px-10">
          <div className="flex flex-col gap-3">
            <p className="eyebrow" style={{ color: "var(--dark-muted)" }}>
              Bengkel
            </p>
            <p className="text-lg tracking-tight">{CLIENT.name}</p>
            <p className="text-sm" style={{ color: "var(--dark-muted)" }}>
              Bengkel mobil di {CLIENT.city}, {CLIENT.region}.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="eyebrow" style={{ color: "var(--dark-muted)" }}>
              {IS_MOBILE_MODE ? "Layanan panggilan" : "Alamat"}
            </p>
            {hasAddress ? (
              <address className="text-sm not-italic" style={{ color: "var(--dark-muted)" }}>
                {CLIENT.address.street}
                <br />
                {CLIENT.address.district} {CLIENT.address.postalCode}
                <br />
                {CLIENT.city}, {CLIENT.region}
              </address>
            ) : (
              <NotFilled className="w-fit border-dark-rule bg-transparent text-dark-muted">
                Alamat belum diisi
              </NotFilled>
            )}
            <TransitionLink
              href={PLACE_PAGE.href}
              className="w-fit text-sm underline underline-offset-4"
              style={{ color: "var(--dark-muted)" }}
            >
              {PLACE_PAGE.label}
            </TransitionLink>
          </div>

          <div className="flex flex-col gap-3">
            <p className="eyebrow" style={{ color: "var(--dark-muted)" }}>
              Jam operasional
            </p>
            {hasHours ? (
              <dl className="flex flex-col gap-1 text-sm" style={{ color: "var(--dark-muted)" }}>
                {DAY_ORDER.map((d) => {
                  const h = CLIENT.hours[d];
                  return (
                    <div key={d} className="flex justify-between gap-4">
                      <dt>{DAY_LABEL[d]}</dt>
                      <dd className="tabular">
                        {h ? `${displayTime(h.open)} - ${displayTime(h.close)}` : "Tutup"}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <NotFilled className="w-fit border-dark-rule bg-transparent text-dark-muted">
                Jam operasional belum diisi
              </NotFilled>
            )}
          </div>

          <div className="flex flex-col gap-3">
            <p className="eyebrow" style={{ color: "var(--dark-muted)" }}>
              Kontak
            </p>
            {hasWhatsApp ? (
              <p className="text-sm" style={{ color: "var(--dark-muted)" }}>
                {CLIENT.contact.whatsappDisplay || `+${CLIENT.contact.whatsapp}`}
              </p>
            ) : (
              <NotFilled className="w-fit border-dark-rule bg-transparent text-dark-muted">
                Nomor WhatsApp belum diisi
              </NotFilled>
            )}
            <WhatsAppLink label="Chat WhatsApp" variant="quiet" className="text-ink-inverse" />
          </div>
        </div>
      </div>

      {/* Baris bawah */}
      <div className="border-t" style={{ borderColor: "var(--dark-rule)" }}>
        <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-8 md:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <nav aria-label="Menu footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {[...NAV, ...LEGAL].map((item) => (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    className="transition-colors hover:text-ink-inverse"
                    style={{ color: "var(--dark-muted)" }}
                  >
                    {item.label}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="text-xs" style={{ color: "var(--dark-muted)" }}>
            {CLIENT.name}. Situs ini tidak memproses pembayaran.
          </p>
        </div>
      </div>
    </footer>
  );
}
