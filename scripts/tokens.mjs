/* Cermin dari token warna di src/app/globals.css.
   Kalau globals.css diubah, ubah juga di sini supaya pemeriksaan kontras
   tetap memeriksa warna yang benar-benar dipakai. */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const configPath = path.join(__dirname, "..", "src", "config", "client.config.ts");

/** Ambil accent hue & chroma langsung dari client.config.ts. */
export function readAccent() {
  const src = fs.readFileSync(configPath, "utf8");
  const m = src.match(
    /accent:\s*\{\s*hue:\s*([0-9.]+)\s*,\s*chroma:\s*([0-9.]+)\s*\}/
  );
  if (!m) throw new Error("Tidak menemukan accent { hue, chroma } di client.config.ts");
  return { hue: Number(m[1]), chroma: Number(m[2]) };
}

export function readClientMeta() {
  const src = fs.readFileSync(configPath, "utf8");
  const grab = (key) => {
    const m = src.match(new RegExp(`\\n  ${key}:\\s*"([^"]*)"`));
    return m ? m[1] : "";
  };
  return { name: grab("name"), slug: grab("slug"), city: grab("city") };
}

/** Token warna sebagai [L, C, H]. */
export function buildTokens({ hue, chroma }) {
  return {
    accentInk: [0.44, chroma, hue],
    accentBase: [0.475, chroma, hue],
    accentHover: [0.4, chroma, hue],
    accentSoft: [0.965, chroma * 0.3, hue],
    accentLine: [0.86, chroma * 0.5, hue],

    ground: [0.978, 0.004, 85],
    surface: [0.996, 0.002, 85],
    panel: [0.945, 0.005, 85],
    ink: [0.205, 0.014, 250],
    inkMuted: [0.455, 0.012, 250],
    inkFaint: [0.5, 0.01, 250],
    inkInverse: [0.975, 0.003, 85],
    rule: [0.885, 0.006, 85],
    ruleStrong: [0.795, 0.008, 85],

    dark: [0.195, 0.014, 250],
    darkRule: [0.31, 0.014, 250],
    darkMuted: [0.735, 0.012, 250],

    statusFull: [0.475, 0.14, 28],
    statusPast: [0.5, 0.01, 250],
  };
}

/** Pasangan warna yang benar-benar dipakai di UI. */
export const PAIRS = [
  ["ink", "ground", "Teks utama di latar halaman"],
  ["ink", "surface", "Teks utama di kartu"],
  ["ink", "panel", "Teks utama di panel"],
  ["ink", "accentSoft", "Teks utama di blok aksen lembut"],
  ["inkMuted", "ground", "Teks sekunder di latar halaman"],
  ["inkMuted", "surface", "Teks sekunder di kartu"],
  ["inkMuted", "panel", "Teks sekunder di panel"],
  ["inkFaint", "ground", "Label kecil di latar halaman"],
  ["accentInk", "ground", "Tautan aksen di latar halaman"],
  ["accentInk", "surface", "Tautan aksen di kartu"],
  ["accentInk", "accentSoft", "Tautan aksen di blok aksen lembut"],
  ["inkInverse", "accentBase", "Teks di tombol utama"],
  ["inkInverse", "accentHover", "Teks di tombol utama saat hover"],
  ["inkInverse", "dark", "Teks di panel gelap"],
  ["darkMuted", "dark", "Teks sekunder di panel gelap"],
  ["statusFull", "ground", "Label slot penuh"],
  ["statusPast", "ground", "Label slot sudah lewat"],
  ["ink", "accentLine", "Teks di atas garis aksen"],
];
