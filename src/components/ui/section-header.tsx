"use client";

/* Satu komponen untuk SEMUA section.
   Urutannya selalu sama dan tidak boleh diubah per halaman:
     1. judul section  2. headline  3. deskripsi singkat  4. CTA */

import { ActionLink } from "@/components/ui/action-link";
import { Reveal } from "@/components/ui/reveal";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  /** 1. Judul section. Ditampilkan kecil di atas headline. */
  label: string;
  /** 2. Headline. */
  headline: string;
  /** 3. Deskripsi singkat. */
  description: string;
  /** 4. CTA. Salah satu dari link internal atau tombol WhatsApp. */
  cta?: { href: string; text: string } | { whatsapp: string };
  /** Tingkat heading yang benar untuk posisinya di halaman. */
  as?: "h1" | "h2" | "h3";
  size?: "display" | "section" | "sub";
  className?: string;
  align?: "start" | "between";
}

export function SectionHeader({
  label,
  headline,
  description,
  cta,
  as: Heading = "h2",
  size = "section",
  className,
  align = "start",
}: SectionHeaderProps) {
  const headingClass =
    size === "display" ? "h-display" : size === "sub" ? "h-sub" : "h-section";

  return (
    <Reveal
      className={cn(
        "flex flex-col gap-5",
        align === "between" &&
          "lg:flex-row lg:items-end lg:justify-between lg:gap-16",
        className
      )}
    >
      <div className="flex flex-col gap-4">
        <p className="eyebrow">{label}</p>
        <Heading className={headingClass}>{headline}</Heading>
      </div>

      <div className="flex flex-col items-start gap-5 lg:max-w-md lg:shrink-0">
        <p className="prose-lead text-[0.95rem]">{description}</p>
        {cta &&
          ("whatsapp" in cta ? (
            <WhatsAppLink label={cta.whatsapp} variant="quiet" />
          ) : (
            <ActionLink href={cta.href}>{cta.text}</ActionLink>
          ))}
      </div>
    </Reveal>
  );
}
