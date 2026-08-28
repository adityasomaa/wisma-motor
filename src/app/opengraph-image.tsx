import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { CLIENT } from "@/config/client.config";
import { accentHex, tokenHex } from "@/lib/palette";

export const alt = `${CLIENT.name} - Bengkel Mobil di ${CLIENT.city}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Gambar OG memakai wordmark klien, bukan foto stok.
   Tidak ada foto bengkel, wajah orang, atau logo merek mobil. */
export default async function OpengraphImage() {
  const [medium, regular] = await Promise.all([
    readFile(path.join(process.cwd(), "src/assets/NeueMontreal-Medium.ttf")),
    readFile(path.join(process.cwd(), "src/assets/NeueMontreal-Regular.ttf")),
  ]);

  const dark = tokenHex("dark");
  const line = tokenHex("darkRule");
  const muted = tokenHex("darkMuted");
  const paper = tokenHex("inkInverse");
  const accent = accentHex("accentLine");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: dark,
          fontFamily: "Neue Montreal",
          padding: 72,
        }}
      >
        {/* Cincin teknis */}
        {[520, 400, 280, 160].map((d, i) => (
          <div
            key={d}
            style={{
              position: "absolute",
              right: -110,
              top: 315 - d / 2,
              width: d,
              height: d,
              borderRadius: d,
              border: `${i === 1 ? 6 : 2}px solid ${i === 1 ? accent : line}`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 291,
            width: 48,
            height: 48,
            borderRadius: 48,
            backgroundColor: accent,
          }}
        />

        {/* Garis atas dan bawah */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 8,
            backgroundColor: accent,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "62%",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              color: muted,
              textTransform: "uppercase",
            }}
          >
            {CLIENT.city} · {CLIENT.region}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 92,
                fontWeight: 500,
                color: paper,
                letterSpacing: -3,
                lineHeight: 1.02,
              }}
            >
              {CLIENT.name}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 24,
                fontSize: 32,
                color: muted,
                letterSpacing: -0.5,
              }}
            >
              Bengkel mobil di {CLIENT.city}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 28,
              fontSize: 22,
              color: muted,
              borderTop: `1px solid ${line}`,
              paddingTop: 24,
            }}
          >
            <span>Servis berkala</span>
            <span>Mesin</span>
            <span>Kaki-kaki</span>
            <span>Rem</span>
            <span>AC</span>
            <span>Kelistrikan</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Neue Montreal", data: medium, weight: 500, style: "normal" },
        { name: "Neue Montreal", data: regular, weight: 400, style: "normal" },
      ],
    }
  );
}
