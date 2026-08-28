import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // WAJIB. Kuota Vercel Image Optimization di akun ini sudah habis.
    // Kalau optimizer menyala, semua gambar kena 402 dan production jadi kosong.
    unoptimized: true,
  },
  poweredByHeader: false,
};

export default nextConfig;
