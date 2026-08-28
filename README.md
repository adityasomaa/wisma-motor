# Wisma Motor

Website bengkel mobil di Denpasar. Dibangun sebagai **template yang dipakai ulang**:
untuk klien berikutnya, yang berubah hanya satu file config.

- Live: https://wisma-motor.onyxcreative.asia
- Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4,
  Framer Motion, Lenis. Tanpa database, tanpa payment gateway.

---

## 1. Menduplikasi project ini untuk klien berikutnya

Ikuti berurutan. Sepuluh langkah, tidak ada yang boleh dilewat.

1. **Salin folder project**, beri nama sesuai slug klien baru.

   ```bash
   cp -r wisma-motor auto-king-motor && cd auto-king-motor
   rm -rf .git node_modules .next && npm install
   ```

2. **Buka `src/config/client.config.ts`.** Ini satu-satunya file yang perlu diubah.
   Isi `name`, `slug`, `siteUrl`, `shortDescription`, `city`, `region`.
   Nilai `slug` harus sama dengan nama repo GitHub, nama project Vercel, dan
   subdomainnya.

3. **Tentukan `serviceMode`.**
   `"workshop"` kalau pelanggan datang ke bengkel, `"mobile"` kalau montir yang
   datang ke pelanggan. Menu, halaman lokasi/area, dan bentuk form booking
   mengikuti nilai ini secara otomatis. Rute yang tidak aktif otomatis 404 dan
   dikeluarkan dari sitemap.

4. **Ganti warna aksen** lewat `accent: { hue, chroma }`. Cukup dua angka.
   Lalu **wajib** jalankan pemeriksaan kontras:

   ```bash
   npm run check:contrast
   ```

   Script berhenti dengan kode 1 kalau ada pasangan warna yang jatuh di bawah
   WCAG AA 4.5:1. Perbaiki dulu sebelum lanjut.

5. **Regenerate grafis** supaya warna aksen ikut berubah:

   ```bash
   npm run graphics
   ```

   Ini menulis ulang `public/graphics/*.svg` dan `src/app/icon.svg`. Hasilnya
   deterministik: input yang sama menghasilkan file yang sama persis.
   (`npm run build` menjalankan ini otomatis lewat `prebuild`.)

6. **Isi data yang sudah dikonfirmasi klien**: `contact.whatsapp`,
   `contact.whatsappDisplay`, `address`, `hours` + `hoursConfirmed: true`.
   Yang belum dikonfirmasi **biarkan kosong**. Website akan menampilkannya
   sebagai penanda "belum diisi" dan mengarahkan pengunjung ke WhatsApp.
   Jangan mengisi nilai karangan.

7. **Sesuaikan aturan booking** di `booking`: panjang slot, jarak minimal
   pemesanan, jangkauan hari ke depan, kapasitas per slot, dan jam istirahat.

8. **Periksa `src/data/catalog.ts`** kalau daftar layanan atau gejala perlu
   ditambah. File itu aman diedit orang non-teknis dan sudah berkomentar.

9. **Jalankan pemeriksaan sebelum deploy**:

   ```bash
   npm run check:contrast
   npx tsc --noEmit
   npx eslint src scripts
   npm run build
   ```

10. **Buat repo GitHub dan project Vercel** dengan nama = slug klien, lalu
    tambahkan subdomain `<slug>.onyxcreative.asia`. Lihat bagian
    [Deploy](#5-deploy) di bawah.

### Yang TIDAK perlu disentuh saat ganti klien

`src/components/**`, `src/lib/**`, `src/app/**`, `scripts/**`, dan `globals.css`.
Kalau ternyata harus mengubah salah satunya untuk seorang klien, itu tanda
nilainya seharusnya pindah ke `client.config.ts`.

---

## 2. Yang nyata dan yang masih lokal

Ditulis terus terang supaya tidak ada yang salah paham saat demo ke klien.

| Bagian | Status | Keterangan |
|---|---|---|
| Semua halaman publik | **Nyata** | Statis, ter-prerender, siap diindeks |
| Validasi form booking | **Nyata, di server** | `POST /api/booking` memvalidasi ulang setiap field. Validasi di browser hanya untuk mempercepat umpan balik dan bisa dilewati siapa saja |
| Penyusunan pesan WhatsApp | **Nyata, di server** | Server yang menyusun teksnya, klien hanya menampilkan |
| Pengiriman ke WhatsApp | **Nyata** | Deep link `wa.me` dengan pesan terisi otomatis |
| Penyimpanan booking | **LOKAL** | `localStorage` di browser pengunjung. Tidak ada server, tidak terlihat dari perangkat lain, hilang kalau data situs dibersihkan |
| Slot yang terkunci | **LOKAL** | Dihitung dari data lokal yang sama |
| Halaman admin `/admin` | **LOKAL, DEMO** | Tanpa login, tanpa server. Ditandai jelas di halamannya, `noindex`, dan dikecualikan dari sitemap |
| Pembayaran | **Tidak ada** | Lihat bagian Pembayaran di bawah |

`POST /api/booking` **tidak menyimpan apa pun**. Tugasnya memvalidasi dan
menyusun pesan.

### Menyambungkan database sungguhan

Semua akses data lewat satu antarmuka: `src/lib/storage/adapter.ts`.
Tidak ada komponen yang menyentuh `localStorage` langsung.

1. Isi `src/lib/storage/db-store.ts` (kerangkanya sudah ada, lengkap dengan
   usulan bentuk tabel di komentar paling atas).
2. Buka `src/lib/storage/index.ts`, ganti `localStore` menjadi `dbStore`.
3. Pindahkan pembuatan booking dari klien ke `src/app/api/booking/route.ts`
   setelah validasi lolos.

Tidak ada file lain yang perlu diubah.

---

## 3. Pembayaran

Situs ini **tidak memakai payment gateway**. Pembayaran diurus di bengkel atau
lewat WhatsApp, dan tidak ada satu pun field pembayaran di form.

Kalau nanti dibutuhkan, lapisan adapternya sudah disiapkan kosong di
`src/lib/payments/adapter.ts`. Langkahnya:

1. Buat implementasi `PaymentAdapter` untuk penyedia yang dipilih.
2. Ganti nilai `payments` yang diekspor di file itu.
3. Panggil `payments.createCharge()` setelah booking berhasil dibuat.

Selama `payments.isActive` bernilai `false`, tidak ada bagian UI mana pun yang
menampilkan harga atau tombol bayar.

---

## 4. Hal yang sengaja TIDAK ditulis di website

Ini bukan kelupaan. Semua di bawah ini belum dikonfirmasi pemilik bengkel, jadi
tidak boleh muncul sebagai klaim. Slotnya ada di `client.config.ts` bagian
`unverified`, dan selama kosong website menampilkannya sebagai pertanyaan yang
diarahkan ke WhatsApp.

- Harga jasa dan harga sparepart. Nol angka, tidak ada "mulai dari".
- Lama pengerjaan. Tidak ada janji berapa jam atau berapa hari.
- **Garansi servis dan sparepart.** Paling berbahaya di kategori ini.
  Isi `unverified.warranty` hanya dengan kalimat yang disetujui pemilik bengkel.
- Merek dan tipe mobil yang bisa ditangani (`unverified.brandsHandled`).
  Catatan: daftar merek di `src/data/catalog.ts` adalah pilihan **mobil milik
  pelanggan** untuk form booking, bukan klaim kemampuan bengkel.
- Sertifikasi, jumlah montir, kapasitas bay, tahun berdiri.
- Rating, jumlah ulasan, jumlah pelanggan, testimoni, nama montir.

Alamat, jam operasional, dan nomor WhatsApp juga diambil dari config dan diberi
penanda "belum diisi" selama masih kosong.

**Status Wisma Motor saat ini:** `contact.whatsapp`, `contact.whatsappDisplay`,
seluruh `address`, `hours`, dan seluruh `unverified` masih kosong. Selama
`contact.whatsapp` kosong, tombol WhatsApp tetap berfungsi tetapi membuka
ringkasan pesan yang bisa disalin, bukan membuka WhatsApp.

---

## 5. Deploy

```bash
npm run dev      # http://localhost:3000
npm run build    # menjalankan npm run graphics lebih dulu
npm start
```

Catatan penting yang tidak boleh diubah:

- `images.unoptimized = true` di `next.config.ts`. Kuota Vercel Image
  Optimization di akun ini sudah habis. Kalau optimizer menyala, semua gambar
  kena 402 dan production tampil kosong.
- Matikan **Deployment Protection / SSO** di project Vercel. Defaultnya menyala
  di team scope dan membuat URL meminta login.
- Project berada di team scope "Onyx Creative Asia", jadi alias otomatis kena
  akhiran `-onyx-creative-asia`. Alias pendek harus diklaim eksplisit.
- Subdomain `<slug>.onyxcreative.asia` ditambahkan manual lewat hPanel Hostinger:
  **Domains > onyxcreative.asia > DNS / Nameservers**. Integrasi Hostinger
  read-only untuk DNS. Di formnya, pilih **type CNAME dulu** baru isi field,
  karena label kolom ketiga berubah dari Value menjadi Target setelah type
  diganti. Sertifikat SSL butuh sekitar 4 menit terbit setelah record masuk.

---

## 6. Peta file

```
src/
  config/client.config.ts     SATU-SATUNYA file yang diubah saat ganti klien
  data/catalog.ts             Layanan, gejala, merek mobil, rentang waktu, status
  lib/
    slots.ts                  Perhitungan slot: tersedia, penuh, sudah lewat, ditutup
    validation.ts             Skema + validasi, dipakai browser DAN server
    whatsapp.ts               Penyusun pesan WhatsApp
    clock.ts                  Sumber waktu (useSyncExternalStore, jam sistem)
    consent.ts                Persetujuan cookie yang benar-benar berpengaruh
    race-delay.ts             Penundaan setTimeout + rAF, tidak bisa nyangkut
    storage/                  adapter.ts, local-store.ts, db-store.ts, index.ts
    payments/adapter.ts       Lapisan pembayaran, sengaja kosong
  components/
    providers/                transition (loader + tirai), lenis, overlay-lock
    layout/                   header, footer, tombol WA melayang, cookie banner
    booking/                  form, slot picker, symptom picker
    sections/                 hero, daftar layanan
    ui/                       listbox, date-field, modal, portal, section-header,
                              whatsapp-link, letter-cascade, magnet-lines
  app/                        Rute. /admin terpisah, tidak muncul di nav
scripts/
  generate-graphics.mjs       Pembuat SVG deterministik
  check-contrast.mjs          Pemeriksa WCAG AA untuk semua pasangan warna
  audit-browser.js            Ditempel ke konsol: gulir horizontal + baris heading
  color.mjs, tokens.mjs       Konversi OKLCH dan tabel token
```

---

## 7. Komponen dari componentry.dev

Dua komponen diambil dari [componentry.dev](https://componentry.dev/docs) dan
**diadaptasi**, bukan dipakai apa adanya. Alasannya ditulis di komentar paling
atas masing-masing file.

| Komponen | Status | Perubahan |
|---|---|---|
| `letter-cascade` | Dipakai, diadaptasi | Lapisan gema dibuang karena menggandakan isi teks di DOM dan merugikan SEO pada judul halaman. Aksesibilitas diperbaiki: susunan huruf `aria-hidden`, teks disediakan sekali lewat `aria-label` di elemen judul. Gerakan ditenangkan dan dimatikan saat `prefers-reduced-motion` |
| `magnet-lines` | Dipakai, ditulis ulang | Versi asli memasang satu listener `mousemove` dan satu `useState` per garis. Pada kisi 9x9 itu 81 listener dan 81 render ulang tiap gerakan kursor. Ditulis ulang: satu listener di container, sudut ditulis ke DOM lewat CSS custom property, nol render ulang React. Dimatikan di perangkat sentuh |

Komponen componentry lain yang **dibuang** karena bentrok dengan arah desain
atau dengan aturan project: semua efek `dither-*`, `noise-texture`, `ascii-effect`,
`matrix-rain`, `pixel-*` (dilarang: tanpa grain, noise, atau tekstur bintik);
`webgl-liquid`, `silk-aurora`, `aurora-flow`, `prism-gradient`, `closing-plasma`,
`liquid-chrome`, `particle-galaxy`, `liquid-blob` (bertabrakan dengan keluarga
visual garis teknis satu aksen); `testimonial-marquee` (nol testimoni);
`pricing-01`, `pricing-02` (nol harga).

---

## 8. Aturan teknis yang dijaga di codebase ini

- **Z-index**: satu skala token di `globals.css` (`--z-content` sampai `--z-skip`).
  Nol raw z-index di seluruh codebase.
- **Heading**: batas baris diatur per breakpoint lewat ukuran font dan
  `max-width` di kelas `.h-display` / `.h-section` / `.h-sub`, bukan lewat
  line break manual. Mobile maksimal 3 baris, tablet 2, desktop 1 untuk H1.
- **Hero**: tepat satu layar memakai `100svh` dikurangi tinggi header. Grafisnya
  statis, tidak zoom saat digulir.
- **Transisi**: urutan tetap halaman menutup, konten berganti, scroll ke atas,
  halaman membuka. Sequence tidak bergantung pada `requestAnimationFrame` saja,
  lihat `src/lib/race-delay.ts`.
- **Waktu**: semua perhitungan "sudah lewat" memakai jam sistem yang dibaca
  ulang, bukan akumulasi frame, lihat `src/lib/clock.ts`.
- **Lenis**: hanya di desktop dengan pointer presisi, mati di halaman admin,
  dan berhenti selama ada kalender, dropdown, modal, atau menu terbuka.
- **CSS custom**: seluruhnya di dalam `@layer` supaya utility Tailwind menang.
- **Dropdown**: tidak memakai `<select>` bawaan. Pola ARIA listbox penuh dengan
  panah, Home/End, type-ahead, Enter/Space, Escape, dan fokus balik ke pemicu.
- **Kalender dan dropdown** dirender lewat portal ke `body` supaya tidak
  terpotong parent `overflow-hidden`.
- **Honeypot** disembunyikan dengan `clip-path`, bukan posisi negatif.
- **Tabel admin** dibungkus container yang menggulir sendiri.

## 9. Pemeriksaan gulir horizontal

Tempel isi `scripts/audit-browser.js` ke konsol devtools pada lebar 375, 768,
dan 1440. Hasil yang benar: `offenders` kosong dan `hScroll: false`.
