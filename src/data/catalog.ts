/* =============================================================================
   DATA ISI WEBSITE
   -----------------------------------------------------------------------------
   File ini berisi semua daftar yang muncul di halaman Layanan dan form Booking:
   kategori layanan, jenis pekerjaan, gejala umum, merek mobil, dan rentang waktu.

   File ini AMAN diedit orang non-teknis. Aturannya cuma tiga:
     1. Jangan menghapus tanda kutip, koma, dan kurung kurawal.
     2. Nilai "id" jangan diubah kalau sudah dipakai (dipakai untuk link dan data
        booking lama). Menambah id baru boleh.
     3. Jangan menulis harga, lama pengerjaan, atau garansi di sini.

   Hal yang khusus per klien (nama, alamat, jam, WhatsApp, area layanan)
   TIDAK ada di sini. Semua itu ada di src/config/client.config.ts
   ========================================================================== */

export interface ServiceItem {
  /** Nama pekerjaan seperti yang biasa disebut pelanggan. */
  name: string;
}

export interface ServiceCategory {
  /** Dipakai di URL dan di data booking. Huruf kecil, tanpa spasi. */
  id: string;
  /** Judul kartu layanan. */
  name: string;
  /** Satu kalimat: layanan ini untuk apa. */
  summary: string;
  /**
   * Gejala yang biasanya mengarah ke kategori ini.
   * Ini bagian paling berguna buat pemilik mobil: dia bisa mengenali
   * masalahnya sendiri sebelum bertanya.
   */
  symptoms: string[];
  /** Jenis pekerjaan yang termasuk kategori ini. */
  items: ServiceItem[];
  /** Nama file gambar di /public/graphics/. Dibuat oleh scripts/generate-graphics.mjs */
  graphic: string;
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "servis-berkala",
    name: "Servis berkala",
    summary:
      "Perawatan rutin yang dijadwalkan berdasarkan jarak tempuh atau waktu pemakaian.",
    symptoms: [
      "Sudah lewat jadwal servis di buku perawatan",
      "Jarak tempuh sudah jauh sejak servis terakhir",
      "Tarikan terasa berbeda dari biasanya",
      "Mau dipakai perjalanan jauh dan ingin dicek dulu",
    ],
    items: [
      { name: "Ganti oli mesin dan filter oli" },
      { name: "Ganti filter udara dan filter kabin" },
      { name: "Pemeriksaan menyeluruh kondisi kendaraan" },
      { name: "Ganti busi" },
      { name: "Ganti oli transmisi dan oli gardan" },
      { name: "Kuras dan isi ulang air radiator" },
      { name: "Pemeriksaan dan penggantian aki" },
    ],
    graphic: "svc-servis-berkala.svg",
  },
  {
    id: "mesin",
    name: "Mesin",
    summary:
      "Pekerjaan pada ruang mesin, mulai dari pemeriksaan gejala sampai pembongkaran.",
    symptoms: [
      "Mesin bergetar saat langsam",
      "Tenaga terasa hilang saat menanjak",
      "Keluar asap dari knalpot",
      "Lampu indikator mesin menyala",
      "Suara kasar dari ruang mesin",
      "Konsumsi bahan bakar berubah drastis",
      "Mesin sulit dinyalakan",
    ],
    items: [
      { name: "Diagnosa dan pembacaan kode kerusakan" },
      { name: "Tune up mesin" },
      { name: "Servis dan pembersihan injektor" },
      { name: "Ganti timing belt atau rantai keteng" },
      { name: "Perbaikan kebocoran oli" },
      { name: "Overhaul mesin" },
      { name: "Perbaikan sistem pendingin dan radiator" },
      { name: "Perbaikan turbo" },
    ],
    graphic: "svc-mesin.svg",
  },
  {
    id: "kaki-kaki",
    name: "Kaki-kaki",
    summary:
      "Sistem suspensi, kemudi, dan roda. Bagian yang paling terasa lewat bunyi dan getaran.",
    symptoms: [
      "Bunyi gluduk saat melewati jalan rusak",
      "Setir bergetar pada kecepatan tertentu",
      "Mobil menarik ke satu sisi",
      "Setir terasa berat atau bunyi saat diputar",
      "Ban aus tidak rata",
      "Bodi terasa limbung saat menikung",
    ],
    items: [
      { name: "Ganti shock absorber" },
      { name: "Ganti tie rod, ball joint, dan bushing" },
      { name: "Spooring dan balancing" },
      { name: "Perbaikan power steering" },
      { name: "Ganti bearing roda" },
      { name: "Ganti karet stabilizer dan link stabilizer" },
      { name: "Perbaikan as roda dan CV joint" },
    ],
    graphic: "svc-kaki-kaki.svg",
  },
  {
    id: "rem",
    name: "Rem",
    summary:
      "Sistem pengereman, dari kampas dan cakram sampai sistem hidroliknya.",
    symptoms: [
      "Bunyi decit atau gesekan logam saat mengerem",
      "Pedal rem terasa dalam atau ngempos",
      "Mobil bergetar saat pengereman",
      "Rem terasa kurang menggigit",
      "Lampu indikator rem menyala",
      "Rem tangan tidak menahan",
    ],
    items: [
      { name: "Ganti kampas rem depan dan belakang" },
      { name: "Bubut atau ganti cakram rem" },
      { name: "Ganti minyak rem" },
      { name: "Perbaikan master rem dan kaliper" },
      { name: "Perbaikan sistem ABS" },
      { name: "Penyetelan rem tangan" },
    ],
    graphic: "svc-rem.svg",
  },
  {
    id: "ac",
    name: "AC",
    summary: "Sistem pendingin kabin, dari sirkulasi udara sampai kompresor.",
    symptoms: [
      "AC tidak dingin atau dingin hanya sebentar",
      "Angin keluar lemah",
      "Bau tidak sedap saat AC dinyalakan",
      "Ada bunyi saat AC dinyalakan",
      "Air menetes di dalam kabin",
      "AC mati sendiri saat mobil berhenti",
    ],
    items: [
      { name: "Servis dan cuci evaporator" },
      { name: "Isi ulang freon dan pengecekan kebocoran" },
      { name: "Ganti filter kabin" },
      { name: "Perbaikan atau ganti kompresor AC" },
      { name: "Ganti kondensor dan dryer" },
      { name: "Perbaikan blower dan motor fan" },
    ],
    graphic: "svc-ac.svg",
  },
  {
    id: "kelistrikan",
    name: "Kelistrikan",
    summary:
      "Kelistrikan bodi dan mesin, termasuk pengisian listrik dan sistem starter.",
    symptoms: [
      "Mobil tidak mau distarter",
      "Aki cepat habis",
      "Lampu redup atau mati sebelah",
      "Power window atau central lock tidak berfungsi",
      "Ada indikator di dasbor yang menyala terus",
      "Klakson atau wiper tidak jalan",
    ],
    items: [
      { name: "Pemeriksaan sistem pengisian dan alternator" },
      { name: "Perbaikan dinamo starter" },
      { name: "Perbaikan kabel bodi dan jalur kelistrikan" },
      { name: "Perbaikan lampu utama dan lampu bodi" },
      { name: "Perbaikan power window dan central lock" },
      { name: "Pemasangan dan perbaikan audio serta kamera mundur" },
    ],
    graphic: "svc-kelistrikan.svg",
  },
  {
    id: "bodi",
    name: "Bodi",
    summary: "Perbaikan bagian luar kendaraan, dari penyok kecil sampai pengecatan.",
    symptoms: [
      "Ada penyok atau baret setelah bersenggolan",
      "Cat kusam, belang, atau mengelupas",
      "Pintu atau kap susah menutup rapat",
      "Bumper retak atau lepas dudukannya",
      "Ada karat di bagian bawah atau sekitar pintu",
    ],
    items: [
      { name: "Perbaikan penyok dan ketok" },
      { name: "Pengecatan sebagian atau menyeluruh" },
      { name: "Poles bodi dan lampu" },
      { name: "Perbaikan bumper" },
      { name: "Perbaikan karat dan pengelasan" },
      { name: "Penyetelan pintu dan kap" },
    ],
    graphic: "svc-bodi.svg",
  },
];

/* ---------------------------------------------------------------------------
   GEJALA UMUM UNTUK FORM BOOKING
   Ini muncul sebagai kotak centang di kolom keluhan supaya pelanggan tidak
   dibiarkan menghadapi kolom kosong. Tetap ada kolom bebas di bawahnya.
   Tambah atau kurangi sesuai keluhan yang paling sering masuk.
--------------------------------------------------------------------------- */
export const COMMON_SYMPTOMS: string[] = [
  "Bunyi saat mengerem",
  "Bunyi saat melewati jalan rusak",
  "Mesin bergetar",
  "Tenaga mesin berkurang",
  "AC tidak dingin",
  "Keluar asap dari knalpot",
  "Mobil susah distarter",
  "Setir bergetar atau menarik ke satu sisi",
  "Lampu indikator menyala di dasbor",
  "Ada rembesan atau tetesan di bawah mobil",
  "Konsumsi bahan bakar berubah",
  "Belum tahu, minta diperiksa",
];

/* ---------------------------------------------------------------------------
   MEREK DAN TIPE MOBIL (untuk form booking)
   -----------------------------------------------------------------------------
   PENTING: daftar ini adalah pilihan MOBIL MILIK PELANGGAN, supaya dia bisa
   menyebutkan kendaraannya dengan cepat. Daftar ini BUKAN klaim bahwa bengkel
   bisa menangani semua merek di bawah.

   Merek yang benar-benar bisa ditangani diisi terpisah di
   src/config/client.config.ts pada bagian unverified.brandsHandled.

   Kalau merek pelanggan tidak ada, dia bisa memilih "Lainnya" dan mengetik
   sendiri. Tambahkan tipe baru cukup dengan menambah teks di dalam array.
--------------------------------------------------------------------------- */
export const CAR_BRANDS: { brand: string; models: string[] }[] = [
  {
    brand: "Toyota",
    models: [
      "Avanza", "Rush", "Innova", "Fortuner", "Agya", "Calya", "Yaris",
      "Vios", "Raize", "Hilux", "Sienta", "Alphard", "Corolla Cross", "Veloz",
    ],
  },
  {
    brand: "Daihatsu",
    models: [
      "Xenia", "Terios", "Ayla", "Sigra", "Gran Max", "Rocky", "Luxio", "Sirion",
    ],
  },
  {
    brand: "Honda",
    models: [
      "Brio", "Jazz", "Mobilio", "BR-V", "HR-V", "CR-V", "City", "Civic", "WR-V", "Freed",
    ],
  },
  {
    brand: "Suzuki",
    models: [
      "Ertiga", "XL7", "Carry", "Baleno", "Ignis", "APV", "Jimny", "S-Presso",
    ],
  },
  {
    brand: "Mitsubishi",
    models: [
      "Xpander", "Pajero Sport", "L300", "Triton", "Mirage", "Xforce", "Outlander",
    ],
  },
  {
    brand: "Nissan",
    models: ["Grand Livina", "Serena", "X-Trail", "March", "Terra", "Magnite"],
  },
  {
    brand: "Hyundai",
    models: ["Creta", "Stargazer", "Palisade", "Santa Fe", "Ioniq 5", "Accent"],
  },
  {
    brand: "Wuling",
    models: ["Confero", "Cortez", "Almaz", "Air ev", "Alvez", "Formo"],
  },
  {
    brand: "Isuzu",
    models: ["Panther", "D-Max", "MU-X", "Traga", "Elf"],
  },
  {
    brand: "Mazda",
    models: ["Mazda2", "Mazda3", "CX-3", "CX-5", "CX-30", "Biante"],
  },
  {
    brand: "Kia",
    models: ["Picanto", "Rio", "Seltos", "Sonet", "Carnival", "Sportage"],
  },
  {
    brand: "Chevrolet",
    models: ["Spin", "Captiva", "Trax", "Aveo", "Trailblazer"],
  },
  {
    brand: "BMW",
    models: ["Seri 3", "Seri 5", "X1", "X3", "X5"],
  },
  {
    brand: "Mercedes-Benz",
    models: ["A-Class", "C-Class", "E-Class", "GLA", "GLC"],
  },
  {
    brand: "Lainnya",
    models: [],
  },
];

/* ---------------------------------------------------------------------------
   RENTANG WAKTU (dipakai HANYA pada mode panggilan)
   Pada mode panggilan tidak ada slot ruangan di bengkel, jadi pelanggan
   memilih rentang, bukan jam persis.
--------------------------------------------------------------------------- */
export const TIME_RANGES: { id: string; label: string }[] = [
  { id: "pagi", label: "Pagi (08.00 - 11.00)" },
  { id: "siang", label: "Siang (11.00 - 14.00)" },
  { id: "sore", label: "Sore (14.00 - 17.00)" },
];

/* ---------------------------------------------------------------------------
   STATUS BOOKING DI HALAMAN ADMIN
--------------------------------------------------------------------------- */
export const BOOKING_STATUSES = [
  { id: "baru", label: "Baru masuk" },
  { id: "masuk", label: "Masuk" },
  { id: "dikerjakan", label: "Dikerjakan" },
  { id: "selesai", label: "Selesai" },
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number]["id"];

/* --- Pembantu -------------------------------------------------------------- */
export const findCategory = (id: string) =>
  SERVICE_CATEGORIES.find((c) => c.id === id);

export const SERVICE_OPTIONS = SERVICE_CATEGORIES.map((c) => ({
  value: c.id,
  label: c.name,
}));
