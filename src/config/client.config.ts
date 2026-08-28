/* =============================================================================
   SATU-SATUNYA FILE YANG PERLU DIUBAH SAAT GANTI KLIEN.
   -----------------------------------------------------------------------------
   Semua yang membedakan satu bengkel dengan bengkel lain ada di file ini.
   Kalau sebuah nilai belum dikonfirmasi ke pemilik bengkel, BIARKAN KOSONG
   (null / string kosong / array kosong). Website akan otomatis menampilkan
   penanda "belum diisi" dan mengarahkan pengunjung ke WhatsApp.

   JANGAN mengisi nilai karangan. Lebih baik kosong daripada salah.
   ========================================================================== */

export type ServiceMode = "workshop" | "mobile";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type DayHours = { open: string; close: string } | null; // null = tutup

export interface ClientConfig {
  /* --- Identitas ---------------------------------------------------------- */
  name: string;
  /** Dipakai untuk nama repo GitHub, nama project Vercel, dan subdomain. */
  slug: string;
  /** Domain final tempat website ini live. Dipakai untuk canonical, sitemap, robots, OG. */
  siteUrl: string;
  /** Satu kalimat netral. Muncul di title dan meta description. */
  shortDescription: string;
  /** Kota / kabupaten. Dipakai di judul halaman dan structured data. */
  city: string;
  region: string;

  /* --- Mode layanan ------------------------------------------------------- */
  /**
   * "workshop" = pelanggan datang ke bengkel. Booking memakai slot waktu.
   * "mobile"   = montir datang ke pelanggan. Booking memakai rentang waktu
   *              + wajib alamat dan area. Halaman "Lokasi" otomatis berganti
   *              menjadi "Area Layanan".
   */
  serviceMode: ServiceMode;

  /* --- Warna aksen -------------------------------------------------------- */
  /**
   * Cukup ubah dua angka ini untuk mengganti seluruh warna aksen situs.
   * hue    : 0-360 (205 = petrol/teal, 25 = oranye, 250 = biru, 145 = hijau)
   * chroma : 0.04 - 0.13. Makin besar makin pekat.
   * Setelah mengubah, JALANKAN: npm run check:contrast
   * Script itu memastikan semua pasangan warna tetap lolos WCAG AA 4.5:1.
   */
  accent: { hue: number; chroma: number };

  /* --- Kontak ------------------------------------------------------------- */
  contact: {
    /** Format internasional tanpa tanda plus. Contoh: "6281234567890". Kosongkan kalau belum tahu. */
    whatsapp: string;
    /** Cara nomor ditulis di layar. Contoh: "+62 812-3456-7890". */
    whatsappDisplay: string;
    /** Opsional. Kosongkan kalau tidak dipakai. */
    email: string;
  };

  /* --- Alamat (dipakai penuh pada mode bengkel) --------------------------- */
  address: {
    street: string;
    district: string;
    postalCode: string;
    /** Link Google Maps yang bisa dibuka pelanggan. */
    mapsUrl: string;
    /** URL embed peta (https://www.google.com/maps/embed?pb=...). Kosongkan kalau belum ada. */
    mapEmbedUrl: string;
    /** Patokan jalan. Contoh: ["Seberang minimarket X", "150 m utara perempatan Y"]. */
    landmarks: string[];
    /** Koordinat untuk structured data. Kosongkan kalau belum tahu. */
    latitude: string;
    longitude: string;
  };

  /* --- Jam operasional ---------------------------------------------------- */
  /**
   * Isi per hari. null = tutup.
   * Selama hoursConfirmed masih false, website menampilkan peringatan bahwa
   * jam operasional belum dikonfirmasi, dan slot booking memakai
   * booking.fallbackHours di bawah sebagai rentang sementara.
   */
  hoursConfirmed: boolean;
  hours: Record<DayKey, DayHours>;

  /* --- Aturan booking ----------------------------------------------------- */
  booking: {
    /** Panjang satu slot dalam menit (mode bengkel). */
    slotMinutes: number;
    /** Jarak minimal pemesanan dari sekarang, dalam jam. */
    minLeadHours: number;
    /** Sejauh berapa hari ke depan pelanggan boleh memesan. */
    maxAdvanceDays: number;
    /** Berapa booking yang bisa diterima dalam satu slot yang sama. */
    slotCapacity: number;
    /** Jam istirahat yang tidak dibuka untuk booking. Kosongkan array kalau tidak ada. */
    breaks: { start: string; end: string }[];
    /** Rentang sementara yang dipakai selama hoursConfirmed masih false. */
    fallbackHours: { open: string; close: string };
  };

  /* --- Area layanan (hanya dipakai saat serviceMode = "mobile") ------------ */
  /**
   * Daftar area yang benar-benar dilayani. Selama masih kosong, form booking
   * tidak menolak area mana pun; pengunjung diarahkan bertanya lewat WhatsApp.
   */
  serviceAreas: string[];

  /* --- BELUM DIKONFIRMASI -------------------------------------------------
   * Semua di bawah ini SENGAJA kosong. Jangan diisi karangan.
   * Selama kosong, website menampilkannya sebagai pertanyaan yang diarahkan
   * ke WhatsApp, bukan sebagai klaim.
   * ---------------------------------------------------------------------- */
  unverified: {
    /** Ketentuan garansi servis dan sparepart. TULIS PERSIS seperti yang pemilik bengkel setujui. */
    warranty: string | null;
    /** Merek dan tipe mobil yang benar-benar bisa ditangani. Contoh: ["Toyota", "Daihatsu"]. */
    brandsHandled: string[];
    /** Sertifikasi resmi yang benar-benar dimiliki. */
    certifications: string[];
    /** Jumlah montir. */
    teamSize: number | null;
    /** Jumlah bay / lift. */
    bayCount: number | null;
    /** Tahun berdiri. */
    foundedYear: number | null;
    /** Metode pembayaran yang diterima. Contoh: ["Tunai", "Transfer bank"]. */
    paymentMethods: string[];
  };
}

export const CLIENT: ClientConfig = {
  name: "Wisma Motor",
  slug: "wisma-motor",
  siteUrl: "https://wisma-motor.onyxcreative.asia",
  shortDescription:
    "Bengkel mobil di Denpasar yang menangani servis berkala, mesin, kaki-kaki, rem, AC, kelistrikan, dan bodi. Ajukan jadwal servis lewat halaman booking.",
  city: "Denpasar",
  region: "Bali",

  serviceMode: "workshop",

  accent: { hue: 205, chroma: 0.086 },

  contact: {
    whatsapp: "", // BELUM DIISI
    whatsappDisplay: "", // BELUM DIISI
    email: "",
  },

  address: {
    street: "", // BELUM DIISI
    district: "", // BELUM DIISI
    postalCode: "",
    mapsUrl: "", // BELUM DIISI
    mapEmbedUrl: "", // BELUM DIISI
    landmarks: [], // BELUM DIISI
    latitude: "",
    longitude: "",
  },

  hoursConfirmed: false, // BELUM DIKONFIRMASI
  hours: {
    mon: null,
    tue: null,
    wed: null,
    thu: null,
    fri: null,
    sat: null,
    sun: null,
  },

  booking: {
    slotMinutes: 60,
    minLeadHours: 3,
    maxAdvanceDays: 30,
    slotCapacity: 1,
    breaks: [{ start: "12:00", end: "13:00" }],
    fallbackHours: { open: "08:00", close: "17:00" },
  },

  serviceAreas: [], // Hanya relevan untuk serviceMode "mobile"

  unverified: {
    warranty: null,
    brandsHandled: [],
    certifications: [],
    teamSize: null,
    bayCount: null,
    foundedYear: null,
    paymentMethods: [],
  },
};

/* --- Turunan otomatis. Tidak perlu diubah. -------------------------------- */

export const IS_MOBILE_MODE = CLIENT.serviceMode === "mobile";
export const IS_WORKSHOP_MODE = CLIENT.serviceMode === "workshop";

/** Halaman lokasi/area, ikut mode layanan. Rute yang tidak aktif otomatis 404. */
export const PLACE_PAGE = IS_MOBILE_MODE
  ? { href: "/area-layanan" as const, label: "Area Layanan" }
  : { href: "/lokasi" as const, label: "Lokasi" };

export const hasWhatsApp = CLIENT.contact.whatsapp.trim().length > 0;
export const hasAddress = CLIENT.address.street.trim().length > 0;
export const hasMapEmbed = CLIENT.address.mapEmbedUrl.trim().length > 0;
export const hasHours =
  CLIENT.hoursConfirmed && Object.values(CLIENT.hours).some((h) => h !== null);
export const hasServiceAreas = CLIENT.serviceAreas.length > 0;
