/**
 * Small in-memory rate limiter.
 * Each server instance keeps its own counters; good enough against simple abuse.
 */
type Bucket = { count: number; resetAt: number };

const store: Map<string, Bucket> =
  (globalThis as { __taplinkLimiter?: Map<string, Bucket> })
    .__taplinkLimiter ?? new Map<string, Bucket>();
(globalThis as { __taplinkLimiter?: Map<string, Bucket> }).__taplinkLimiter =
  store;

function sweep(now: number) {
  if (store.size < 5000) return;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export type LimitResult = { ok: boolean; retryAfterSec: number };

/** Counts one hit and says if the key is still under the limit. */
export function hitLimit(
  key: string,
  limit: number,
  windowMs: number,
): LimitResult {
  const now = Date.now();
  sweep(now);
  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  current.count += 1;
  if (current.count > limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  return { ok: true, retryAfterSec: 0 };
}

/** True only once per window for a key (used to count a page view once). */
export function firstTimeIn(key: string, windowMs: number): boolean {
  const now = Date.now();
  sweep(now);
  const current = store.get(key);
  if (current && current.resetAt > now) return false;
  store.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}

export function clearLimit(key: string): void {
  store.delete(key);
}

export function clientIp(requestHeaders: Headers): string {
  const forwarded = requestHeaders.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return requestHeaders.get("x-real-ip")?.trim() || "local";
}
