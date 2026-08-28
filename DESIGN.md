# Sistem Desain

Catatan keputusan desain untuk situs ini dan untuk klien berikutnya yang
memakai template yang sama.

## Adegan yang dipakai sebagai acuan

Pemilik mobil berdiri di samping mobilnya yang baru saja mengeluarkan bunyi
aneh, di pinggir jalan Denpasar jam dua siang, silau, sambil menyipitkan mata
ke layar HP.

Adegan itu yang menentukan hampir semua keputusan di bawah: latar terang supaya
terbaca di bawah matahari, nada tenang bukan mendesak, dan alur booking yang
bisa diselesaikan sambil berdiri.

## Warna

Strategi: **restrained**. Netral bernada hangat, satu aksen dingin.

Semua warna ditulis dalam OKLCH di `src/app/globals.css`. Tidak ada `#000` dan
tidak ada `#fff`; setiap netral diberi sedikit rona.

- **Kertas** hangat (`hue 85`) untuk latar dan panel.
- **Tinta** dingin (`hue 250`) untuk teks dan panel gelap. Kontras suhu antara
  kertas hangat dan tinta dingin yang membuat halaman terasa seperti lembar
  cetak teknis, bukan UI generik.
- **Aksen** petrol (`hue 205`, `chroma 0.086`) untuk klien ini.

Aksen sengaja **bukan merah dan bukan oranye**. Dua warna itu refleks pertama
untuk kategori otomotif, dan keduanya membaca sebagai peringatan. Nada situs ini
menenangkan, bukan mendesak. Petrol juga membaca sebagai warna alat ukur, yang
cocok dengan bahasa visualnya.

Ganti aksen cukup lewat dua angka di `client.config.ts`. Seluruh ramp diturunkan
dari sana, termasuk warna di dalam SVG. Setiap perubahan **wajib** lewat
`npm run check:contrast` (18 pasangan, semuanya harus lolos WCAG AA 4.5:1).

## Tipografi

Neue Montreal, self-hosted WOFF2, tiga berat (400, 500, 700). Satu keluarga
untuk seluruh situs. Register teknisnya datang dari label huruf kapital kecil
dengan letter-spacing lebar (`.eyebrow`), bukan dari font kedua.

Batas baris judul diatur per breakpoint lewat ukuran font dan `max-width` di
`.h-display`, `.h-section`, `.h-sub`. Tidak ada line break manual.

| Kelas | Mobile | Tablet | Desktop |
|---|---|---|---|
| `.h-display` | maks 15ch | maks 21ch | maks 34ch |
| `.h-section` | maks 17ch | maks 24ch | maks 38ch |
| `.h-sub` | maks 22ch | maks 30ch | maks 40ch |

Paragraf dibatasi 62ch.

## Tata letak

Kerangka gambar teknis: garis rambut 1px sebagai pemisah, bukan kartu bertumpuk.

- Kategori layanan memakai **baris berpembatas**, bukan kisi kartu seragam.
  Tiap baris punya nomor urut, judul, ringkasan, contoh gejala, dan grafis yang
  berbeda-beda.
- Halaman Layanan memakai susunan **zig-zag** dua kolom yang berselang-seling
  arah, dengan kolom kiri sticky di desktop.
- Kartu hanya dipakai kalau memang butuh elevasi. Tidak ada kartu di dalam
  kartu.

## Grafis

Semua gambar dihasilkan `scripts/generate-graphics.mjs`, deterministik, dan
mengikuti warna aksen di config.

Bahasa bentuknya: komponen mesin, roda, dan garis diagnostik. Lingkaran
konsentris, tanda skala, gelombang, jalur sirkuit siku.

Yang sengaja tidak ada: grain, noise, tekstur bintik, foto, wajah orang, dan
logo merek mobil mana pun.

Tiap kategori layanan punya komposisi berbeda supaya kartu bisa dibedakan
sekilas tanpa membaca judulnya: dial interval, blok silinder, pegas dan lengkung
roda, cakram berventilasi, kipas radial, jalur sirkuit, profil bodi.

## Gerak

Tenang dan searah. Ease keluar eksponensial (`cubic-bezier(0.22, 1, 0.36, 1)`),
tanpa bounce dan tanpa elastic. Hanya `transform` dan `opacity` yang dianimasikan.

- Loader pembuka: garis teknis menggambar dirinya sendiri, 1,5 detik.
- Tirai transisi: sapuan vertikal, tutup 560 ms, tahan 140 ms, buka 640 ms.
- Reveal saat masuk viewport: geser 14px, 720 ms.
- Grafis hero tidak bergerak sama sekali saat halaman digulir.

Semuanya berhenti saat `prefers-reduced-motion` aktif.

## Yang tidak boleh masuk

- Gradient pada teks.
- Glassmorphism sebagai hiasan.
- Blok metrik besar dengan angka raksasa (situs ini nol angka klaim).
- Kisi kartu seragam berulang.
- Grain, noise, atau tekstur bintik di bagian mana pun.
