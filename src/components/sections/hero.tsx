"use client";

/* Hero tepat satu layar (tinggi layar dikurangi tinggi header).
   Memakai svh, bukan vh, supaya tidak ikut berubah ukuran waktu bilah browser
   di HP muncul dan hilang saat digulir.
   Grafisnya diam saja saat halaman digulir. Tidak ada zoom. */

import Image from "next/image";
import {
  CLIENT,
  IS_MOBILE_MODE,
  PLACE_PAGE,
  hasAddress,
  hasHours,
} from "@/config/client.config";
import { ActionLink } from "@/components/ui/action-link";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { NotFilled } from "@/components/ui/not-filled";
import { LetterCascade } from "@/components/ui/letter-cascade";
import { TransitionLink } from "@/components/ui/transition-link";
import { DAY_LABEL, DAY_ORDER, displayTime } from "@/lib/time";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-rule md:h-[calc(100svh-4.5rem)]"
    >
      {/* Grafis. Statis, tidak ikut bergerak atau membesar saat digulir. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-[-28%] w-[135vw] max-w-none -translate-y-1/2 opacity-[0.16] sm:right-[-18%] sm:w-[85vw] sm:opacity-25 lg:right-[-4%] lg:w-[52vw] lg:opacity-100"
      >
        <Image
          src="/graphics/hero.svg"
          alt=""
          width={900}
          height={900}
          priority
          className="h-auto w-full"
        />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col justify-center px-5 py-8 md:px-8 lg:px-10">
        <div className="flex max-w-2xl flex-col gap-5 lg:gap-6">
          <p className="eyebrow">
            {CLIENT.name} <span aria-hidden="true">/</span> {CLIENT.city}, {CLIENT.region}
          </p>

          {/* Teks judul disediakan sekali lewat aria-label di sini, sementara
              susunan hurufnya di dalam LetterCascade diberi aria-hidden. */}
          <h1
            id="hero-title"
            className="h-display"
            aria-label={`Bengkel mobil di ${CLIENT.city}`}
          >
            <LetterCascade text={`Bengkel mobil di ${CLIENT.city}`} />
          </h1>

          <p className="prose-lead max-w-xl text-[0.95rem] sm:text-base">
            Servis berkala, mesin, kaki-kaki, rem, AC, kelistrikan, dan bodi.
            {IS_MOBILE_MODE
              ? " Sampaikan keluhan dan alamat Anda lebih dulu, montir yang datang."
              : " Sampaikan keluhannya lebih dulu, lalu pilih waktu servis di halaman booking."}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <ActionLink href="/booking" variant="solid" className="bg-accent hover:bg-accent-hover">
              Booking servis
            </ActionLink>
            <WhatsAppLink label="Chat WhatsApp dari hero" variant="outline">
              Chat WhatsApp
            </WhatsAppLink>
          </div>
        </div>
      </div>

      {/* Bilah informasi bawah */}
      <div className="relative border-t border-rule bg-ground/80 backdrop-blur-[2px]">
        <div className="mx-auto grid max-w-[1320px] gap-x-10 gap-y-3 px-5 py-4 md:grid-cols-3 md:px-8 md:py-5 lg:px-10">
          <Cell label={IS_MOBILE_MODE ? "Cara kerja" : "Alamat"}>
            {IS_MOBILE_MODE ? (
              <span>Montir datang ke lokasi Anda</span>
            ) : hasAddress ? (
              <span>
                {CLIENT.address.street}, {CLIENT.address.district}
              </span>
            ) : (
              <NotFilled>Alamat belum diisi</NotFilled>
            )}
          </Cell>

          <Cell label="Jam operasional">
            {hasHours ? (
              <span className="tabular">{summariseHours()}</span>
            ) : (
              <NotFilled>Jam operasional belum diisi</NotFilled>
            )}
          </Cell>

          <Cell label={PLACE_PAGE.label}>
            <TransitionLink
              href={PLACE_PAGE.href}
              className="text-accent-ink underline underline-offset-4 transition-colors hover:text-ink"
            >
              {IS_MOBILE_MODE ? "Lihat area yang dilayani" : "Lihat peta dan patokan jalan"}
            </TransitionLink>
          </Cell>
        </div>
      </div>
    </section>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="eyebrow text-[0.625rem]">{label}</p>
      <div className="text-sm text-ink">{children}</div>
    </div>
  );
}

function summariseHours(): string {
  const open = DAY_ORDER.filter((d) => CLIENT.hours[d]);
  if (open.length === 0) return "";
  const first = CLIENT.hours[open[0]]!;
  const same = open.every(
    (d) => CLIENT.hours[d]!.open === first.open && CLIENT.hours[d]!.close === first.close
  );
  if (same && open.length === 7) {
    return `Setiap hari ${displayTime(first.open)} - ${displayTime(first.close)}`;
  }
  if (same) {
    return `${DAY_LABEL[open[0]]} - ${DAY_LABEL[open[open.length - 1]]} ${displayTime(
      first.open
    )} - ${displayTime(first.close)}`;
  }
  return `${DAY_LABEL[open[0]]} ${displayTime(first.open)} - ${displayTime(first.close)}`;
}
