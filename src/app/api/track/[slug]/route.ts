import { getClient } from "@/lib/clients";
import { clientIp, firstTimeIn, hitLimit } from "@/lib/ratelimit";
import {
  isSourceKey,
  isTrackTarget,
  recordClick,
  recordView,
  type SourceKey,
  type TrackTarget,
} from "@/lib/stats";

export const dynamic = "force-dynamic";

const VIEW_DEDUPE_MS = 30 * 60 * 1000;

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const ip = clientIp(request.headers);

  // At most 120 events per minute from one visitor on one page.
  const limit = await hitLimit(`track:${ip}:${slug}`, 120, 60 * 1000);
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

  const payload = (body ?? {}) as {
    type?: unknown;
    target?: unknown;
    source?: unknown;
  };
  const isView = payload.type === "view";
  const isClick = payload.type === "click" && isTrackTarget(payload.target);
  if (!isView && !isClick) {
    return Response.json({ ok: false }, { status: 400 });
  }

  try {
    const client = await getClient(slug);
    if (!client) return Response.json({ ok: false }, { status: 404 });
    if (isView) {
      // Reloads from the same visitor within 30 minutes count as one view.
      if (!(await firstTimeIn(`viewed:${ip}:${slug}`, VIEW_DEDUPE_MS))) {
        return Response.json({ ok: true, deduped: true });
      }
      const source: SourceKey = isSourceKey(payload.source)
        ? payload.source
        : "link";
      await recordView(slug, source);
    } else {
      await recordClick(slug, payload.target as TrackTarget);
    }
  } catch (err) {
    console.error("Track error:", err);
    return Response.json({ ok: false }, { status: 500 });
  }

  return Response.json({ ok: true });
}
