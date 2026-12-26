import { ImageResponse } from "next/og";
import { getClient } from "@/lib/clients";
import { resolveRedirect } from "@/lib/redirects";
import { siteOrigin } from "@/lib/site";
import { paletteOf } from "@/lib/theme";

export const dynamic = "force-dynamic";

let cachedFont: ArrayBuffer | null | undefined;

/** Loads Cairo (supports Arabic and Latin) once for the social preview image. */
async function loadCairo(): Promise<ArrayBuffer | null> {
  if (cachedFont !== undefined) return cachedFont;
  try {
    const css = await fetch(
      "https://fonts.googleapis.com/css2?family=Cairo:wght@800&display=swap",
      {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 6.1; WOW64)" },
        cache: "force-cache",
      },
    ).then((r) => r.text());
    const match = css.match(/src:\s*url\(([^)]+)\)/);
    if (!match?.[1]) {
      cachedFont = null;
      return null;
    }
    const res = await fetch(match[1], { cache: "force-cache" });
    if (!res.ok) {
      cachedFont = null;
      return null;
    }
    cachedFont = await res.arrayBuffer();
    return cachedFont;
  } catch {
    cachedFont = null;
    return null;
  }
}

async function avatarDataUri(url: string): Promise<string> {
  if (!url) return "";
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return "";
    const type = res.headers.get("content-type") || "image/jpeg";
    if (!type.startsWith("image/")) return "";
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > 3 * 1024 * 1024) return "";
    return `data:${type};base64,${buffer.toString("base64")}`;
  } catch {
    return "";
  }
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const client = await getClient(slug);
  if (!client) {
    const target = await resolveRedirect(slug).catch(() => null);
    if (target) {
      return Response.redirect(`${siteOrigin(request)}/api/og/${target}`, 307);
    }
    return new Response("Not found", { status: 404 });
  }

  const palette = paletteOf(client.theme);
  const origin = siteOrigin(request);
  const avatarUrl = client.avatarUrl
    ? client.avatarUrl.startsWith("http")
      ? client.avatarUrl
      : origin + client.avatarUrl
    : "";
  const [font, avatar] = await Promise.all([loadCairo(), avatarDataUri(avatarUrl)]);

  const initials = client.name.trim().charAt(0).toUpperCase() || "T";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: `linear-gradient(135deg, ${palette.from} 0%, ${palette.to} 100%)`,
          color: "#ffffff",
          fontFamily: "Cairo, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            T
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, opacity: 0.92 }}>
            TapLink DZ
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatar}
              alt=""
              width={190}
              height={190}
              style={{
                width: 190,
                height: 190,
                borderRadius: 999,
                objectFit: "cover",
                border: "6px solid rgba(255,255,255,0.85)",
              }}
            />
          ) : (
            <div
              style={{
                width: 190,
                height: 190,
                borderRadius: 999,
                background: "rgba(255,255,255,0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 84,
                fontWeight: 800,
                border: "6px solid rgba(255,255,255,0.85)",
              }}
            >
              {initials}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
            <div
              style={{
                fontSize: client.name.length > 18 ? 54 : 68,
                fontWeight: 800,
                lineHeight: 1.15,
              }}
            >
              {client.name}
            </div>
            {client.jobTitle && (
              <div style={{ marginTop: 12, fontSize: 34, opacity: 0.92 }}>
                {client.jobTitle}
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            opacity: 0.9,
          }}
        >
          <span>{client.location || "Annaba, Algérie"}</span>
          <span>{`${origin.replace(/^https?:\/\//, "")}/${client.slug}`}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: font
        ? [{ name: "Cairo", data: font, weight: 800, style: "normal" }]
        : undefined,
      headers: { "Cache-Control": "public, max-age=3600" },
    },
  );
}
