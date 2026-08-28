/* Versi TypeScript dari konversi OKLCH ke hex.
   Dipakai di tempat yang tidak bisa membaca CSS variable, misalnya pembuatan
   gambar Open Graph. Angka L dan C di sini harus sama dengan yang ada di
   src/app/globals.css dan scripts/tokens.mjs */

import { CLIENT } from "@/config/client.config";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function oklchToHex(L: number, C: number, H: number): string {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  const enc = lin.map((c) => {
    const v = clamp01(c);
    return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  });

  return (
    "#" +
    enc
      .map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, "0"))
      .join("")
  );
}

const { hue, chroma } = CLIENT.accent;

const ACCENT: Record<string, [number, number, number]> = {
  accentInk: [0.44, chroma, hue],
  accentBase: [0.475, chroma, hue],
  accentHover: [0.4, chroma, hue],
  accentSoft: [0.965, chroma * 0.3, hue],
  accentLine: [0.86, chroma * 0.5, hue],
};

const NEUTRAL: Record<string, [number, number, number]> = {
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
};

export const accentHex = (name: keyof typeof ACCENT | string) =>
  oklchToHex(...(ACCENT[name] ?? ACCENT.accentBase));

export const tokenHex = (name: keyof typeof NEUTRAL | string) =>
  oklchToHex(...(NEUTRAL[name] ?? NEUTRAL.ink));
