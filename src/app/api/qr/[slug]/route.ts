import QRCode from "qrcode";
import { getClient } from "@/lib/clients";
import { clientIp, hitLimit } from "@/lib/ratelimit";
import { resolveRedirect } from "@/lib/redirects";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow, noarchive" };

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const limit = await hitLimit(`qr:${clientIp(request.headers)}`, 60, 60 * 1000);
  if (!limit.ok) {
    return new Response("Too many requests", {
      status: 429,
      headers: { ...NOINDEX, "Retry-After": String(limit.retryAfterSec) },
    });
  }

  const { slug } = await context.params;
  const client = await getClient(slug);
  if (!client) {
    const target = await resolveRedirect(slug).catch(() => null);
    if (target) {
      return Response.redirect(`${siteOrigin(request)}/api/qr/${target}`, 307);
    }
    return new Response("Not found", { status: 404, headers: NOINDEX });
  }

  // src=qr lets the statistics split QR scans from NFC taps and shared links.
  const target = `${siteOrigin(request)}/${client.slug}?src=qr`;
  const png = await QRCode.toBuffer(target, {
    type: "png",
    width: 1000,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const download = new URL(request.url).searchParams.get("download") === "1";
  const headers: Record<string, string> = {
    ...NOINDEX,
    "Content-Type": "image/png",
    "Cache-Control": "no-store",
  };
  if (download) {
    headers["Content-Disposition"] = `attachment; filename="qr-${client.slug}.png"`;
  }
  return new Response(new Uint8Array(png), { status: 200, headers });
}
