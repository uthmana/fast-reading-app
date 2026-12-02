/**
 * Small in-memory fixed-window rate limiter for public endpoints.
 *
 * State lives in this server process, so it is per instance: it stops a
 * single client from flooding one server, not a distributed attack. Use a
 * shared store (Redis, the DB) if the app runs on several instances.
 */
type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_KEYS = 10_000;

/** Client IP from the proxy headers ("unknown" when absent). */
export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Counts a hit for `key`. Returns `{ ok: false, retryAfter }` (seconds) once
 * more than `limit` hits happen within `windowMs`.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) {
      for (const [k, b] of Array.from(buckets)) {
        if (b.resetAt <= now) buckets.delete(k);
      }
      // Still full: drop the oldest entry rather than grow without bound.
      if (buckets.size >= MAX_KEYS) {
        const oldest = buckets.keys().next().value;
        if (oldest !== undefined) buckets.delete(oldest);
      }
    }
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      ok: false as const,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }
  return { ok: true as const };
}

/*
 * Failure counting (e.g. login guesses): unlike `rateLimit`, only failed
 * attempts count, and a success clears the counter.
 */

/** Seconds until `key` unlocks, or 0 when fewer than `limit` failures. */
export function lockedFor(key: string, limit: number) {
  const bucket = buckets.get(key);
  const now = Date.now();
  if (!bucket || bucket.resetAt <= now || bucket.count < limit) return 0;
  return Math.ceil((bucket.resetAt - now) / 1000);
}

/**
 * Counts one failure. Failures expire `windowMs` after the first one; the
 * failure that reaches `limit` locks the key for a full `windowMs` from now.
 */
export function recordFailure(key: string, limit: number, windowMs: number) {
  rateLimit(key, Number.MAX_SAFE_INTEGER, windowMs);
  const bucket = buckets.get(key);
  if (bucket && bucket.count === limit) bucket.resetAt = Date.now() + windowMs;
}

/** Forgets the failures for `key` (after a successful attempt). */
export function clearFailures(key: string) {
  buckets.delete(key);
}
