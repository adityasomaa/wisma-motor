import type { MetadataRoute } from "next";
import { CLIENT, IS_MOBILE_MODE } from "@/config/client.config";

export default function robots(): MetadataRoute.Robots {
  const base = CLIENT.siteUrl.replace(/\/$/, "");

  // Rute yang tidak aktif pada mode layanan saat ini ikut dilarang, supaya
  // tidak ada halaman yatim yang terindeks setelah mode diganti.
  const inactivePlaceRoute = IS_MOBILE_MODE ? "/lokasi" : "/area-layanan";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", inactivePlaceRoute],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
