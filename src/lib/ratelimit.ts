/**
 * Rate limiter.
 * - When Upstash Redis REST is configured (UPSTASH_REDIS_REST_URL +
 *   UPSTASH_REDIS_REST_TOKEN), counters live in Redis and are shared by all
 *   server instances.
 * - Otherwise counters live in server memory (one counter set per instance),
 *   which is good enough against simple abuse.
 */
type Bucket = { count: number; resetAt: number };

const store: Map<string, Bucket> =
  (globalThis as { __taplinkLimiter?: Map<string, Bucket> })
    .__taplinkLimiter ?? new Map<string, Bucket>();
(globalThis as { __taplinkLimiter?: Map<string, Bucket> }).__taplinkLimiter =
  store;

const KEY_PREFIX = "taplink:rl:";

function redisUrl(): string {
  return (process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
}

function redisToken(): string {
  return (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
}

export function persistentLimits(): boolean {
  return Boolean(redisUrl() && redisToken());
}

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(redisUrl(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${redisToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Limit store HTTP ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

function sweep(now: number) {
  if (store.size < 5000) return;
  for (const [key, bucket] of store) {
    if (bucket.resetAt <= now) store.delete(key);
  }
}

export type LimitResult = { ok: boolean; retryAfterSec: number };

function memoryHitLimit(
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

/** Counts one hit and says if the key is still under the limit. */
export async function hitLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<LimitResult> {
  if (persistentLimits()) {
    try {
      const name = KEY_PREFIX + key;
      const count = Number(await redis(["INCR", name]));
      if (!Number.isFinite(count)) throw new Error("Bad limit store reply");
      if (count === 1) await redis(["PEXPIRE", name, windowMs]);
      if (count <= limit) return { ok: true, retryAfterSec: 0 };
      const ttl = Number(await redis(["PTTL", name]));
      const waitMs = Number.isFinite(ttl) && ttl > 0 ? ttl : windowMs;
      return { ok: false, retryAfterSec: Math.max(1, Math.ceil(waitMs / 1000)) };
    } catch (err) {
      console.error("Limit store error:", err);
    }
  }
  return memoryHitLimit(key, limit, windowMs);
}

/** True only once per window for a key (used to count a page view once). */
export async function firstTimeIn(key: string, windowMs: number): Promise<boolean> {
  if (persistentLimits()) {
    try {
      const result = await redis([
        "SET",
        KEY_PREFIX + key,
        "1",
        "PX",
        windowMs,
        "NX",
      ]);
      return result === "OK";
    } catch (err) {
      console.error("Limit store error:", err);
    }
  }
  const now = Date.now();
  sweep(now);
  const current = store.get(key);
  if (current && current.resetAt > now) return false;
  store.set(key, { count: 1, resetAt: now + windowMs });
  return true;
}

export async function clearLimit(key: string): Promise<void> {
  store.delete(key);
  if (persistentLimits()) {
    try {
      await redis(["DEL", KEY_PREFIX + key]);
    } catch (err) {
      console.error("Limit store error:", err);
    }
  }
}

export function clientIp(requestHeaders: Headers): string {
  const forwarded = requestHeaders.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return requestHeaders.get("x-real-ip")?.trim() || "local";
}
