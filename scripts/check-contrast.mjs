/* Periksa setiap pasangan warna terhadap WCAG AA 4.5:1.
   JALANKAN SETIAP KALI WARNA AKSEN DIGANTI UNTUK KLIEN BARU:
     npm run check:contrast
   Keluar dengan kode 1 kalau ada pasangan yang gagal. */

import { contrastRatio, oklchToHex } from "./color.mjs";
import { buildTokens, readAccent, PAIRS } from "./tokens.mjs";

const accent = readAccent();
const T = buildTokens(accent);

console.log(`\nAksen: hue ${accent.hue}, chroma ${accent.chroma}\n`);

let failed = 0;
const rows = PAIRS.map(([fg, bg, label]) => {
  const ratio = contrastRatio(T[fg], T[bg]);
  const pass = ratio >= 4.5;
  if (!pass) failed++;
  return {
    pasangan: `${fg} / ${bg}`,
    hex: `${oklchToHex(...T[fg])} / ${oklchToHex(...T[bg])}`,
    rasio: ratio.toFixed(2),
    status: pass ? "LULUS" : "GAGAL",
    keterangan: label,
  };
});

console.table(rows);

if (failed > 0) {
  console.error(
    `\n${failed} pasangan warna GAGAL WCAG AA 4.5:1.\n` +
      `Perbaiki dengan menurunkan nilai L pada token teks, atau menurunkan chroma aksen ` +
      `di src/config/client.config.ts, lalu jalankan ulang.\n`
  );
  process.exit(1);
}

console.log(`Semua ${rows.length} pasangan warna lolos WCAG AA 4.5:1.\n`);
