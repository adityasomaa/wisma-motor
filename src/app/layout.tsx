import type { Metadata, Viewport } from "next";
import "./globals.css";
import {
  CLIENT,
  IS_MOBILE_MODE,
  hasAddress,
  hasHours,
  hasWhatsApp,
} from "@/config/client.config";
import { DAY_LABEL, DAY_ORDER } from "@/lib/time";
import { OverlayLockProvider } from "@/components/providers/overlay-lock";
import { TransitionProvider } from "@/components/providers/transition";
import { LenisProvider } from "@/components/providers/lenis";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingWhatsApp } from "@/components/layout/floating-whatsapp";
import { CookieBanner } from "@/components/layout/cookie-banner";

export const metadata: Metadata = {
  metadataBase: new URL(CLIENT.siteUrl),
  title: {
    default: `${CLIENT.name} - Bengkel Mobil di ${CLIENT.city}`,
    template: `%s - ${CLIENT.name}`,
  },
  description: CLIENT.shortDescription,
  applicationName: CLIENT.name,
  alternates: { canonical: "/" },
  keywords: [
    `bengkel mobil ${CLIENT.city}`,
    `servis mobil ${CLIENT.city}`,
    "servis berkala mobil",
    "servis AC mobil",
    "perbaikan kaki-kaki mobil",
    "ganti kampas rem mobil",
    "booking servis mobil",
    CLIENT.name,
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: CLIENT.name,
    title: `${CLIENT.name} - Bengkel Mobil di ${CLIENT.city}`,
    description: CLIENT.shortDescription,
    url: CLIENT.siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: `${CLIENT.name} - Bengkel Mobil di ${CLIENT.city}`,
    description: CLIENT.shortDescription,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f9f8f5",
  colorScheme: "light",
};

/* Structured data. Hanya memuat data yang benar-benar sudah diisi di config.
   Alamat dan jam operasional yang belum dikonfirmasi TIDAK dikarang di sini. */
function structuredData() {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: CLIENT.name,
    description: CLIENT.shortDescription,
    url: CLIENT.siteUrl,
    areaServed: {
      "@type": "City",
      name: CLIENT.city,
      containedInPlace: { "@type": "AdministrativeArea", name: CLIENT.region },
    },
    currenciesAccepted: "IDR",
    isAccessibleForFree: true,
  };

  if (hasWhatsApp) {
    data.telephone = `+${CLIENT.contact.whatsapp}`;
    data.contactPoint = {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: `+${CLIENT.contact.whatsapp}`,
      availableLanguage: ["id"],
    };
  }

  if (hasAddress) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: CLIENT.address.street,
      addressLocality: CLIENT.city,
      addressRegion: CLIENT.region,
      postalCode: CLIENT.address.postalCode || undefined,
      addressCountry: "ID",
    };
  }

  if (CLIENT.address.latitude && CLIENT.address.longitude) {
    data.geo = {
      "@type": "GeoCoordinates",
      latitude: CLIENT.address.latitude,
      longitude: CLIENT.address.longitude,
    };
  }

  if (hasHours) {
    const map: Record<string, string> = {
      mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday",
      fri: "Friday", sat: "Saturday", sun: "Sunday",
    };
    data.openingHoursSpecification = DAY_ORDER.filter((d) => CLIENT.hours[d]).map((d) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${map[d]}`,
      opens: CLIENT.hours[d]!.open,
      closes: CLIENT.hours[d]!.close,
      name: DAY_LABEL[d],
    }));
  }

  if (IS_MOBILE_MODE && CLIENT.serviceAreas.length > 0) {
    data.serviceArea = CLIENT.serviceAreas.map((a) => ({ "@type": "Place", name: a }));
  }

  return data;
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      style={
        {
          "--accent-h": String(CLIENT.accent.hue),
          "--accent-c": String(CLIENT.accent.chroma),
        } as React.CSSProperties
      }
    >
      <head>
        <link
          rel="preload"
          href="/fonts/NeueMontreal-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/NeueMontreal-Medium.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }}
        />
      </head>
      <body className="antialiased">
        <OverlayLockProvider>
          <a
            href="#konten"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-skip) focus:border focus:border-ink focus:bg-surface focus:px-4 focus:py-2 focus:text-sm"
          >
            Lompat ke konten utama
          </a>

          <TransitionProvider>
            <LenisProvider />
            <SiteHeader />
            <main id="konten" className="pb-fab-safe lg:pb-0">
              {children}
            </main>
            <SiteFooter />
            <FloatingWhatsApp />
            <CookieBanner />
          </TransitionProvider>
        </OverlayLockProvider>
      </body>
    </html>
  );
}
