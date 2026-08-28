import type { MetadataRoute } from "next";
import { CLIENT, PLACE_PAGE } from "@/config/client.config";

/* Halaman admin sengaja TIDAK dimasukkan ke sitemap dan diberi noindex.
   Rute lokasi/area layanan ikut mode layanan, jadi hanya yang aktif yang
   masuk sitemap. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = CLIENT.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const routes: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
    { path: "/", priority: 1, freq: "monthly" },
    { path: "/layanan", priority: 0.9, freq: "monthly" },
    { path: "/booking", priority: 0.9, freq: "monthly" },
    { path: PLACE_PAGE.href, priority: 0.7, freq: "yearly" },
    { path: "/kontak", priority: 0.6, freq: "yearly" },
    { path: "/privasi", priority: 0.2, freq: "yearly" },
    { path: "/ketentuan", priority: 0.2, freq: "yearly" },
  ];

  return routes.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
