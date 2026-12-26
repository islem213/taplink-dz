import { isLang } from "@/lib/i18n";
import { createOrder } from "@/lib/orders";
import { clientIp, hitLimit } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

/** Saves a card order request from the homepage form. */
export async function POST(request: Request) {
  const ip = clientIp(request.headers);
  const limit = await hitLimit(`order:${ip}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { ok: false },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;
  const name = typeof data.name === "string" ? data.name : "";
  const phone = typeof data.phone === "string" ? data.phone : "";
  const city = typeof data.city === "string" ? data.city : "";
  const lang = isLang(data.lang) ? data.lang : "ar";

  try {
    const order = await createOrder({ name, phone, city, lang });
    if (!order) return Response.json({ ok: false }, { status: 400 });
    return Response.json({ ok: true, id: order.id });
  } catch (err) {
    console.error("Order save error:", err);
    return Response.json({ ok: false }, { status: 503 });
  }
}
