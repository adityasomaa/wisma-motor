"use client";

/* Diadaptasi dari komponen "letter-cascade" milik componentry.dev
   (https://componentry.dev/docs/components/letter-cascade).

   Tiga perubahan yang disengaja:

   1. Lapisan gema dibuang. Versi asli menggandakan setiap huruf menjadi dua
      elemen (depan dan gema). Isi teksnya jadi terbaca ganda di DOM, dan itu
      merugikan mesin pencari pada elemen sepenting judul halaman. Di sini
      hurufnya hanya satu lapis, gerakannya diambil dari gelombang miring
      bertahap.

   2. Aksesibilitas. Seluruh susunan huruf diberi aria-hidden, dan teks aslinya
      disediakan sekali lewat aria-label pada elemen judul yang membungkusnya.

   3. Gerakannya ditenangkan dan dimatikan saat pengguna memilih
      prefers-reduced-motion. */

import { motion, stagger, useAnimate, type AnimationOptions } from "framer-motion";
import { Fragment, useCallback, useRef, useState } from "react";
import { cn } from "@/lib/cn";

interface Props {
  text: string;
  className?: string;
  letterClassName?: string;
  staggerDuration?: number;
}

export function LetterCascade({
  text,
  className,
  letterClassName,
  staggerDuration = 0.026,
}: Props) {
  const [scope, animate] = useAnimate();
  const busy = useRef(false);
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  const trigger = useCallback(() => {
    if (busy.current || reduced) return;
    busy.current = true;

    const options: AnimationOptions = {
      duration: 0.62,
      ease: [0.22, 1, 0.36, 1],
      delay: stagger(staggerDuration, { from: "first" }),
    };

    animate(
      ".cascade-letter",
      { rotateX: [0, 62, 0], y: [0, -5, 0], opacity: [1, 0.55, 1] },
      options
    ).then(() => {
      busy.current = false;
    });
  }, [animate, staggerDuration, reduced]);

  return (
    <span
      ref={scope}
      aria-hidden="true"
      onMouseEnter={trigger}
      className={cn("select-none", className)}
    >
      {/* Dipecah per kata dulu, baru per huruf, supaya judul tetap bisa
          berganti baris di tempat yang wajar pada layar sempit. */}
      {text.split(" ").map((word, w, words) => (
        // Kata dibungkus elemen inline dengan whitespace-nowrap, bukan flex.
        // Kalau memakai flex, tiap huruf jadi elemen blok dan teks judulnya
        // terbaca terpisah baris per huruf oleh mesin pencari.
        // Spasi antar kata sengaja diletakkan DI LUAR pembungkus nowrap,
        // supaya judul tetap punya tempat untuk berganti baris.
        <Fragment key={`${word}-${w}`}>
          <span className="inline whitespace-nowrap">
            {word.split("").map((letter, i) => (
              <motion.span
                key={`${letter}-${i}`}
                className={cn("cascade-letter inline-block", letterClassName)}
                style={{ transformOrigin: "bottom center", transformPerspective: 700 }}
              >
                {letter}
              </motion.span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </span>
  );
}
