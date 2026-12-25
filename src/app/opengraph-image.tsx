import { ImageResponse } from "next/og";

export const alt = "TapLink DZ — Votre carte de visite, réinventée";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social preview image for the homepage. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "72px",
          background:
            "linear-gradient(135deg, #022c22 0%, #064e3b 48%, #0f766e 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            maxWidth: 660,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 28,
              fontWeight: 800,
              opacity: 0.92,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: "rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              T
            </div>
            TapLink DZ
          </div>
          <div
            style={{
              marginTop: 34,
              display: "flex",
              flexDirection: "column",
              fontSize: 68,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: -1.5,
            }}
          >
            <span>Votre carte de visite.</span>
            <span>Réinventée.</span>
          </div>
          <div
            style={{
              marginTop: 26,
              fontSize: 26,
              lineHeight: 1.5,
              opacity: 0.85,
            }}
          >
            NFC + QR Code · Sans application · Algérie
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 300,
            height: 460,
            borderRadius: 48,
            border: "10px solid rgba(255,255,255,0.9)",
            background: "rgba(255,255,255,0.1)",
            transform: "rotate(-6deg)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              width: 220,
              borderRadius: 34,
              background: "#ffffff",
              padding: "30px 20px",
              color: "#0f172a",
            }}
          >
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 999,
                background: "linear-gradient(135deg, #10b981, #0d9488)",
                display: "flex",
              }}
            />
            <div
              style={{
                marginTop: 18,
                fontSize: 20,
                fontWeight: 800,
              }}
            >
              Votre nom
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 14,
                fontWeight: 700,
                color: "#047857",
              }}
            >
              Votre métier
            </div>
            <div
              style={{
                marginTop: 20,
                width: "100%",
                height: 36,
                borderRadius: 12,
                background: "#25D366",
                display: "flex",
              }}
            />
            <div
              style={{
                marginTop: 10,
                width: "100%",
                height: 36,
                borderRadius: 12,
                background: "#065f46",
                display: "flex",
              }}
            />
            <div
              style={{
                marginTop: 10,
                width: "100%",
                height: 36,
                borderRadius: 12,
                border: "2px solid #a7f3d0",
                display: "flex",
              }}
            />
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
