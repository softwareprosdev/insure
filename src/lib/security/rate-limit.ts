import "server-only";

/**
 * In-memory sliding-window rate limiter. Good enough for a single-instance
 * deployment; swap the store for Redis/Upstash before scaling out to
 * multiple instances, since limits here are per-process.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Periodically sweep expired buckets so this Map can't grow unbounded.
setInterval(
  () => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  },
  5 * 60 * 1000,
).unref?.();

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
};

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { success: true, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { success: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { success: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

/** Common limiter presets keyed by intent. */
export const RateLimits = {
  login: { limit: 8, windowMs: 60_000 },
  register: { limit: 5, windowMs: 60_000 * 10 },
  quoteForm: { limit: 5, windowMs: 60_000 },
  contactForm: { limit: 5, windowMs: 60_000 },
  passwordReset: { limit: 5, windowMs: 60_000 * 10 },
} as const;
