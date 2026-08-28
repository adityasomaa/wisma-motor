"use client";

/* Daftar kategori layanan.
   Bukan kartu seragam berjejer: tiap baris memakai komposisi grafis yang
   berbeda supaya bisa dibedakan sekilas tanpa membaca judulnya. */

import Image from "next/image";
import { SERVICE_CATEGORIES } from "@/data/catalog";
import { Reveal } from "@/components/ui/reveal";
import { TransitionLink } from "@/components/ui/transition-link";

export function ServiceList({ limit }: { limit?: number }) {
  const items = limit ? SERVICE_CATEGORIES.slice(0, limit) : SERVICE_CATEGORIES;

  return (
    <ul className="mt-12 divide-y divide-rule border-y border-rule md:mt-16">
      {items.map((c, i) => (
        <Reveal as="li" key={c.id} delay={Math.min(i, 4) * 60}>
          <TransitionLink
            href={`/layanan#${c.id}`}
            className="group grid grid-cols-[2.5rem_1fr] items-start gap-x-4 gap-y-4 py-7 transition-colors hover:bg-accent-soft md:grid-cols-[3.5rem_1fr_13rem] md:items-center md:gap-x-8 md:py-8 lg:grid-cols-[4rem_1fr_16rem_2rem]"
          >
            <span className="eyebrow tabular pt-1 md:pt-0">
              {String(i + 1).padStart(2, "0")}
            </span>

            <div className="flex flex-col gap-2">
              <h3 className="text-xl tracking-tight md:text-2xl">{c.name}</h3>
              <p className="max-w-xl text-sm text-ink-muted">{c.summary}</p>
              <p className="mt-1 text-xs text-ink-faint">
                Contoh gejala: {c.symptoms.slice(0, 2).join(", ").toLowerCase()}
              </p>
            </div>

            <div className="col-span-2 md:col-span-1">
              <Image
                src={`/graphics/${c.graphic}`}
                alt=""
                width={440}
                height={300}
                aria-hidden="true"
                className="h-auto w-full border border-rule transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5"
              />
            </div>

            <span
              aria-hidden="true"
              className="hidden justify-self-end text-ink-muted transition-transform duration-300 group-hover:translate-x-1 lg:block"
            >
              <svg viewBox="0 0 16 16" className="size-4" fill="none">
                <path
                  d="M2 8h11M9 4l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </TransitionLink>
        </Reveal>
      ))}
    </ul>
  );
}
