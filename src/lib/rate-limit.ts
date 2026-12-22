/**
 * Sliding-window rate limiter.
 * Design decision: a pure, dependency-free function with the clock passed in, so every rule is
 * unit-tested. State lives in memory, which is "best effort" on serverless hosting (each server
 * instance has its own counters). It stops accidental and casual abuse; for strict guarantees,
 * swap the `Map` for a shared store such as Redis without changing the callers.
 */
export interface LimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  /** Max requests allowed per key inside the window. */
  limit: number;
  windowMs: number;
  /** Safety cap so a flood of different keys cannot grow memory forever. */
  maxKeys?: number;
}

export function createRateLimiter({ limit, windowMs, maxKeys = 5000 }: RateLimiterOptions) {
  // key -> timestamps (ms) of that visitor's recent requests, oldest first.
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now: number = Date.now()): LimitResult {
      const recent = (hits.get(key) ?? []).filter((t) => t > now - windowMs);

      if (recent.length >= limit) {
        hits.set(key, recent);
        // The oldest hit leaves the window first; that is when a slot frees up.
        return { allowed: false, remaining: 0, retryAfterSeconds: Math.ceil((recent[0] + windowMs - now) / 1000) };
      }

      recent.push(now);
      hits.delete(key); // re-insert so the Map's order is least-recently-used first
      hits.set(key, recent);
      if (hits.size > maxKeys) {
        const oldest = hits.keys().next().value;
        if (oldest !== undefined) hits.delete(oldest);
      }
      return { allowed: true, remaining: limit - recent.length, retryAfterSeconds: 0 };
    },

    reset() {
      hits.clear();
    },
  };
}

/** "45 seconds", "1 minute", "12 minutes": friendly wording for the error message. */
export function formatWait(seconds: number): string {
  if (seconds < 60) return `${Math.max(seconds, 1)} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}
