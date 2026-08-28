/* =============================================================================
   PEMBUAT GRAFIS SVG
   -----------------------------------------------------------------------------
   Semua gambar di website ini dihasilkan dari script ini, bukan dari foto stok.
   Hasilnya deterministik: menjalankan ulang script menghasilkan file yang persis
   sama, dan warna aksen otomatis mengikuti src/config/client.config.ts

     npm run graphics

   Aturan yang dijaga di sini:
     - Tidak ada grain, noise, atau tekstur bintik sama sekali.
     - Tidak ada yang berpura-pura menjadi foto bengkel, wajah orang,
       atau logo merek mobil.
     - Satu warna aksen. Sisanya garis rambut netral.
     - Tiap kategori layanan punya komposisi yang berbeda supaya kartu layanan
       bisa dibedakan sekilas tanpa membaca judulnya.
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { oklchToHex } from "./color.mjs";
import { buildTokens, readAccent, readClientMeta } from "./tokens.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "public", "graphics");
fs.mkdirSync(OUT, { recursive: true });

const accent = readAccent();
const meta = readClientMeta();
const T = buildTokens(accent);

const C = {
  accent: oklchToHex(...T.accentBase),
  accentInk: oklchToHex(...T.accentInk),
  accentSoft: oklchToHex(...T.accentSoft),
  accentLine: oklchToHex(...T.accentLine),
  ink: oklchToHex(...T.ink),
  rule: oklchToHex(...T.rule),
  ruleStrong: oklchToHex(...T.ruleStrong),
  ground: oklchToHex(...T.ground),
  surface: oklchToHex(...T.surface),
  panel: oklchToHex(...T.panel),
  dark: oklchToHex(...T.dark),
};

/* --- PRNG deterministik (mulberry32). Tidak memakai Math.random. --------- */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 1000) / 1000;
const pol = (cx, cy, r, deg) => [
  n(cx + r * Math.cos((deg * Math.PI) / 180)),
  n(cy + r * Math.sin((deg * Math.PI) / 180)),
];

/* --- Elemen dasar -------------------------------------------------------- */

const hairGrid = (w, h, step, color = C.rule, opacity = 0.75) => {
  let d = "";
  for (let x = step; x < w; x += step) d += `M${x} 0V${h}`;
  for (let y = step; y < h; y += step) d += `M0 ${y}H${w}`;
  return `<path d="${d}" stroke="${color}" stroke-width="1" opacity="${opacity}"/>`;
};

const ticks = (cx, cy, r1, r2, count, color, from = 0, width = 1) => {
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = from + (360 / count) * i;
    const [x1, y1] = pol(cx, cy, r1, a);
    const [x2, y2] = pol(cx, cy, r2, a);
    d += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
};

const arc = (cx, cy, r, a0, a1, color, width = 2, cap = "round") => {
  const [x0, y0] = pol(cx, cy, r, a0);
  const [x1, y1] = pol(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `<path d="M${x0} ${y0}A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="${cap}"/>`;
};

/** Garis diagnostik: gelombang deterministik, bukan acak per-render. */
const wave = (x, y, w, h, seed, color, width = 2, points = 46) => {
  const r = rng(seed);
  const amps = Array.from({ length: 5 }, () => 0.25 + r() * 0.75);
  const freqs = [1.1, 2.3, 3.7, 5.9, 8.3];
  const phase = Array.from({ length: 5 }, () => r() * Math.PI * 2);
  let d = "";
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    let v = 0;
    for (let k = 0; k < 5; k++) {
      v += amps[k] * Math.sin(t * Math.PI * 2 * freqs[k] + phase[k]);
    }
    v /= amps.reduce((s, a) => s + a, 0) * 1.15;
    const px = n(x + t * w);
    const py = n(y + h / 2 - (v * h) / 2);
    d += (i === 0 ? "M" : "L") + px + " " + py;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
};

const dots = (list, color, r = 3) =>
  list
    .map(([x, y]) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}"/>`)
    .join("");

const svg = (w, h, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" role="img"${extra}>${body}</svg>\n`;

const write = (name, content) => {
  fs.writeFileSync(path.join(OUT, name), content, "utf8");
  console.log("  ->", name);
};

/* =============================================================================
   KARTU LAYANAN — 7 komposisi yang sengaja dibuat berbeda satu sama lain
   ========================================================================== */

const CARD_W = 440;
const CARD_H = 300;

function frame(seedGrid = true) {
  return `<rect width="${CARD_W}" height="${CARD_H}" fill="${C.surface || C.ground}"/>${
    seedGrid ? hairGrid(CARD_W, CARD_H, 20, C.rule, 0.55) : ""
  }`;
}

/* 1. Servis berkala — dial interval perawatan */
function gServisBerkala() {
  const cx = 220,
    cy = 150;
  let b = frame();
  b += ticks(cx, cy, 96, 108, 60, C.rule, 0, 1);
  b += ticks(cx, cy, 90, 108, 12, C.ruleStrong, 0, 1.5);
  b += `<circle cx="${cx}" cy="${cy}" r="78" stroke="${C.rule}" stroke-width="1"/>`;
  b += arc(cx, cy, 78, -90, 128, C.accent, 6, "butt");
  b += `<circle cx="${cx}" cy="${cy}" r="46" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  b += ticks(cx, cy, 46, 56, 8, C.rule, 22.5, 1);
  const [hx, hy] = pol(cx, cy, 62, 128);
  b += `<path d="M${cx} ${cy}L${hx} ${hy}" stroke="${C.accentInk}" stroke-width="3" stroke-linecap="round"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="7" fill="${C.accentInk}"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="14" stroke="${C.accentLine}" stroke-width="2"/>`;
  // tetesan oli
  b += `<path d="M366 96c0 0 -18 22 -18 33a18 18 0 0 0 36 0c0-11-18-33-18-33z" stroke="${C.accentInk}" stroke-width="2" fill="${C.accentSoft}"/>`;
  b += `<path d="M54 236h84" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  b += `<path d="M54 236v-14M138 236v-14" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* 2. Mesin — blok silinder + poros engkol + garis diagnostik */
function gMesin() {
  let b = frame();
  const x0 = 66,
    y0 = 58,
    cw = 52,
    gap = 14;
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * (cw + gap);
    const depth = 34 + ((i * 17) % 41);
    b += `<rect x="${x}" y="${y0}" width="${cw}" height="96" stroke="${C.rule}" stroke-width="1"/>`;
    b += `<rect x="${x + 6}" y="${y0 + depth}" width="${cw - 12}" height="26" fill="${
      i === 1 ? C.accentSoft : "none"
    }" stroke="${i === 1 ? C.accentInk : C.ruleStrong}" stroke-width="2"/>`;
    b += `<path d="M${x + cw / 2} ${y0 + depth + 26}L${x + cw / 2} ${y0 + 112}" stroke="${
      i === 1 ? C.accentInk : C.ruleStrong
    }" stroke-width="2"/>`;
    b += `<circle cx="${x + cw / 2}" cy="${y0 + 118}" r="6" stroke="${
      i === 1 ? C.accentInk : C.ruleStrong
    }" stroke-width="2" fill="${C.ground}"/>`;
  }
  b += `<path d="M${x0 + 26} ${y0 + 118}H${x0 + 3 * (cw + gap) + 26}" stroke="${C.ruleStrong}" stroke-width="3" stroke-linecap="round"/>`;
  b += wave(66, 200, 308, 56, 12007, C.accent, 2);
  b += `<path d="M66 228h308" stroke="${C.rule}" stroke-width="1" stroke-dasharray="3 5"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* 3. Kaki-kaki — per keong + peredam + lengkung roda */
function gKakiKaki() {
  let b = frame();
  // pegas
  let d = "M150 62";
  for (let i = 0; i < 9; i++) {
    const y = 62 + i * 16;
    d += `C${i % 2 ? 190 : 110} ${y + 5} ${i % 2 ? 190 : 110} ${y + 11} 150 ${y + 16}`;
  }
  b += `<path d="${d}" stroke="${C.accentInk}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M108 56h84M118 214h64" stroke="${C.ruleStrong}" stroke-width="3" stroke-linecap="round"/>`;
  b += `<rect x="138" y="150" width="24" height="66" stroke="${C.ruleStrong}" stroke-width="1" fill="${C.ground}"/>`;
  // lengkung roda + as
  b += arc(322, 156, 84, 178, 2, C.rule, 1);
  b += `<circle cx="322" cy="156" r="58" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  b += `<circle cx="322" cy="156" r="20" stroke="${C.accent}" stroke-width="2"/>`;
  b += ticks(322, 156, 22, 56, 10, C.rule, 9, 1);
  b += `<path d="M238 240h168" stroke="${C.ink}" stroke-width="2"/>`;
  b += dots([[322, 156]], C.accentInk, 4);
  return svg(CARD_W, CARD_H, b);
}

/* 4. Rem — cakram berventilasi + kaliper */
function gRem() {
  const cx = 200,
    cy = 150;
  let b = frame();
  b += `<circle cx="${cx}" cy="${cy}" r="106" stroke="${C.rule}" stroke-width="1"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="96" stroke="${C.ruleStrong}" stroke-width="2"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="52" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  // lubang ventilasi
  for (let i = 0; i < 28; i++) {
    const a = (360 / 28) * i;
    const [x1, y1] = pol(cx, cy, 62, a);
    const [x2, y2] = pol(cx, cy, 88, a + 7);
    b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.rule}" stroke-width="3" stroke-linecap="round"/>`;
  }
  b += ticks(cx, cy, 20, 34, 5, C.ruleStrong, -90, 2);
  b += `<circle cx="${cx}" cy="${cy}" r="18" stroke="${C.ink}" stroke-width="2"/>`;
  // kaliper menjepit dari kanan
  b += `<path d="M296 108h44a14 14 0 0 1 14 14v56a14 14 0 0 1-14 14h-44z" fill="${C.accentSoft}" stroke="${C.accentInk}" stroke-width="2"/>`;
  b += `<path d="M296 118v64M312 132h34M312 150h34M312 168h34" stroke="${C.accentInk}" stroke-width="2" stroke-linecap="round"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* 5. AC — kipas radial + aliran udara berlapis */
function gAc() {
  const cx = 148,
    cy = 150;
  let b = frame();
  b += `<circle cx="${cx}" cy="${cy}" r="92" stroke="${C.rule}" stroke-width="1"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (360 / 7) * i - 90;
    const [x1, y1] = pol(cx, cy, 22, a);
    const [x2, y2] = pol(cx, cy, 84, a - 20);
    const [x3, y3] = pol(cx, cy, 84, a + 6);
    b += `<path d="M${x1} ${y1}Q${x2} ${y2} ${x3} ${y3}Z" fill="${
      i === 0 ? C.accentSoft : "none"
    }" stroke="${i === 0 ? C.accentInk : C.ruleStrong}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  b += `<circle cx="${cx}" cy="${cy}" r="18" fill="${C.ground}" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="5" fill="${C.accentInk}"/>`;
  // aliran udara
  for (let i = 0; i < 4; i++) {
    const y = 92 + i * 34;
    b += `<path d="M262 ${y}h84" stroke="${C.accentLine}" stroke-width="3" stroke-linecap="round"/>`;
    b += `<path d="M${262 + (i % 2 ? 24 : 0)} ${y + 14}h${58 - (i % 2 ? 0 : 12)}" stroke="${C.rule}" stroke-width="3" stroke-linecap="round"/>`;
  }
  b += `<path d="M262 74v152" stroke="${C.ruleStrong}" stroke-width="1" stroke-dasharray="4 6"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* 6. Kelistrikan — jalur sirkuit siku + simpul + terminal aki */
function gKelistrikan() {
  let b = frame();
  const paths = [
    "M52 84h78l30 30h96",
    "M52 132h44l34 34h130l26-26h48",
    "M52 190h122l28 28h84",
    "M256 84h68l30 30v52",
  ];
  paths.forEach((d, i) => {
    b += `<path d="${d}" stroke="${i === 1 ? C.accent : C.ruleStrong}" stroke-width="${
      i === 1 ? 3 : 2
    }" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  b += dots(
    [
      [52, 84],
      [256, 114],
      [52, 132],
      [388, 140],
      [52, 190],
      [354, 218],
      [354, 166],
    ],
    C.ruleStrong,
    4
  );
  b += dots(
    [
      [130, 84],
      [214, 166],
    ],
    C.accentInk,
    5
  );
  // terminal aki
  b += `<rect x="284" y="196" width="96" height="56" fill="${C.ground}" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<rect x="298" y="186" width="18" height="12" fill="${C.accentInk}"/>`;
  b += `<rect x="348" y="186" width="18" height="12" fill="${C.ruleStrong}"/>`;
  b += `<path d="M306 214v20M296 224h20M348 224h20" stroke="${C.ink}" stroke-width="2" stroke-linecap="round"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* 7. Bodi — profil panel + garis kontur permukaan */
function gBodi() {
  let b = frame();
  const profile =
    "M52 214c22-6 34-38 62-58 26-19 52-38 96-40 46-2 74 14 96 32 18 15 38 34 62 40";
  b += `<path d="${profile}" stroke="${C.ink}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  for (let i = 1; i <= 5; i++) {
    b += `<path d="${profile}" transform="translate(0 ${i * 13}) scale(1 ${
      1 - i * 0.012
    })" stroke="${i === 2 ? C.accent : C.rule}" stroke-width="${i === 2 ? 2 : 1}" fill="none" opacity="${
      1 - i * 0.11
    }"/>`;
  }
  // penyok yang diukur
  b += `<circle cx="248" cy="132" r="26" stroke="${C.accentInk}" stroke-width="2" stroke-dasharray="5 5"/>`;
  b += `<path d="M248 96V70M248 70h64" stroke="${C.accentInk}" stroke-width="1.5"/>`;
  b += `<rect x="312" y="58" width="46" height="24" fill="${C.accentSoft}" stroke="${C.accentInk}" stroke-width="1.5"/>`;
  b += `<path d="M52 262h336" stroke="${C.rule}" stroke-width="1"/>`;
  b += `<path d="M52 256v12M388 256v12M220 256v12" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  return svg(CARD_W, CARD_H, b);
}

/* =============================================================================
   HERO — gambar teknis besar, tenang, tidak zoom saat scroll
   ========================================================================== */
function gHero() {
  const W = 900,
    H = 900;
  const cx = 470,
    cy = 440;
  let b = `<rect width="${W}" height="${H}" fill="none"/>`;
  b += `<g opacity="0.9">${hairGrid(W, H, 45, C.rule, 0.6)}</g>`;

  // lingkaran acuan
  b += `<circle cx="${cx}" cy="${cy}" r="330" stroke="${C.rule}" stroke-width="1"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="262" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  b += ticks(cx, cy, 262, 282, 72, C.rule, 0, 1);
  b += ticks(cx, cy, 258, 288, 12, C.ruleStrong, 0, 1.5);

  // rotor
  b += `<circle cx="${cx}" cy="${cy}" r="196" stroke="${C.ink}" stroke-width="2"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="108" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  for (let i = 0; i < 36; i++) {
    const a = (360 / 36) * i;
    const [x1, y1] = pol(cx, cy, 122, a);
    const [x2, y2] = pol(cx, cy, 182, a + 6);
    b += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.rule}" stroke-width="4" stroke-linecap="round"/>`;
  }
  b += arc(cx, cy, 196, -96, 44, C.accent, 7, "butt");
  b += `<circle cx="${cx}" cy="${cy}" r="46" stroke="${C.ink}" stroke-width="2" fill="${C.ground}"/>`;
  b += ticks(cx, cy, 50, 70, 5, C.ruleStrong, -90, 3);
  b += `<circle cx="${cx}" cy="${cy}" r="13" fill="${C.accentInk}"/>`;

  // salib acuan
  b += `<path d="M${cx} ${cy - 350}v46M${cx} ${cy + 304}v46M${cx - 350} ${cy}h46M${
    cx + 304
  } ${cy}h46" stroke="${C.ruleStrong}" stroke-width="1"/>`;

  // garis diagnostik di bawah
  b += wave(120, 742, 700, 96, 90210, C.accentInk, 2.5);
  b += `<path d="M120 742h700M120 838h700" stroke="${C.rule}" stroke-width="1"/>`;
  b += `<path d="M120 790h700" stroke="${C.rule}" stroke-width="1" stroke-dasharray="2 8"/>`;

  // penunjuk ukuran
  b += `<path d="M120 128h228M120 122v12M348 122v12" stroke="${C.ruleStrong}" stroke-width="1"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="330" stroke="${C.accentLine}" stroke-width="1" stroke-dasharray="1 11"/>`;

  const [lx, ly] = pol(cx, cy, 196, -38);
  b += `<path d="M${lx} ${ly}L${lx + 106} ${ly - 88}h96" stroke="${C.accentInk}" stroke-width="1.5"/>`;
  b += `<circle cx="${lx}" cy="${ly}" r="5" fill="${C.accentInk}"/>`;

  return svg(W, H, b, ' aria-hidden="true"');
}

/* =============================================================================
   PETA CADANGAN — dipakai kalau embed peta belum diisi di config
   ========================================================================== */
function gMapPlaceholder() {
  const W = 900,
    H = 520;
  let b = `<rect width="${W}" height="${H}" fill="${C.panel}"/>`;
  b += hairGrid(W, H, 40, C.rule, 0.85);
  const r = rng(4711);
  // jalan
  const roads = [
    "M0 190h900",
    "M0 366h900",
    "M242 0v520",
    "M596 0v520",
    "M0 60L340 0",
    "M596 366L900 470",
  ];
  roads.forEach((d, i) => {
    b += `<path d="${d}" stroke="${C.ruleStrong}" stroke-width="${i < 4 ? 10 : 6}" stroke-linecap="round"/>`;
    b += `<path d="${d}" stroke="${C.ground}" stroke-width="${i < 4 ? 6 : 3}" stroke-linecap="round"/>`;
  });
  // blok bangunan
  for (let i = 0; i < 26; i++) {
    const x = Math.round(r() * 840) + 10;
    const y = Math.round(r() * 460) + 10;
    const w = 28 + Math.round(r() * 54);
    const h = 22 + Math.round(r() * 46);
    b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.ground}" stroke="${C.rule}" stroke-width="1" opacity="0.9"/>`;
  }
  // penanda
  b += `<circle cx="450" cy="270" r="46" fill="${C.accentSoft}" stroke="${C.accentInk}" stroke-width="2"/>`;
  b += `<circle cx="450" cy="270" r="12" fill="${C.accentInk}"/>`;
  b += ticks(450, 270, 54, 68, 4, C.accentInk, -90, 2);
  return svg(W, H, b, ' aria-hidden="true"');
}

/* =============================================================================
   IKON SITUS — latar transparan, diturunkan dari inisial nama klien
   ========================================================================== */
function gIcon() {
  const initials = meta.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  let b = "";
  b += `<circle cx="256" cy="256" r="228" stroke="${C.accentInk}" stroke-width="24"/>`;
  b += ticks(256, 256, 172, 208, 12, C.accentInk, -90, 16);
  b += `<text x="256" y="256" text-anchor="middle" dominant-baseline="central" font-family="Neue Montreal, Helvetica, Arial, sans-serif" font-size="${
    initials.length > 1 ? 168 : 220
  }" font-weight="700" letter-spacing="-6" fill="${C.ink}">${initials}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" fill="none">${b}</svg>\n`;
}

/* =============================================================================
   JALANKAN
   ========================================================================== */
console.log(`\nMembuat grafis untuk ${meta.name} (aksen ${C.accent})\n`);

write("hero.svg", gHero());
write("map-placeholder.svg", gMapPlaceholder());
write("svc-servis-berkala.svg", gServisBerkala());
write("svc-mesin.svg", gMesin());
write("svc-kaki-kaki.svg", gKakiKaki());
write("svc-rem.svg", gRem());
write("svc-ac.svg", gAc());
write("svc-kelistrikan.svg", gKelistrikan());
write("svc-bodi.svg", gBodi());

fs.writeFileSync(path.join(__dirname, "..", "src", "app", "icon.svg"), gIcon(), "utf8");
console.log("  -> src/app/icon.svg (latar transparan)");

console.log("\nSelesai.\n");
