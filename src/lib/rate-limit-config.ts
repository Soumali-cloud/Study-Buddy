import { createRateLimiter, formatWait, type LimitResult } from "./rate-limit";

/**
 * How much AI a single visitor may use. A full study session is roughly 4-6 calls
 * (notes, explanation, flashcards, quiz, a few questions), so these allow normal studying
 * while stopping loops and scripts. Override with environment variables.
 */
const fromEnv = (name: string, fallback: number) => {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

const limiters = {
  // Burst guard: stops rapid-fire clicking or scripts.
  minute: createRateLimiter({ limit: fromEnv("RATE_LIMIT_PER_MINUTE", 10), windowMs: 60_000 }),
  // Overall allowance per visitor.
  hour: createRateLimiter({ limit: fromEnv("RATE_LIMIT_PER_HOUR", 60), windowMs: 60 * 60_000 }),
  // Watching a video is the most expensive call, so it gets its own tighter limit.
  video: createRateLimiter({ limit: fromEnv("RATE_LIMIT_VIDEO_PER_HOUR", 8), windowMs: 60 * 60_000 }),
};

export type Bucket = "default" | "video";

/**
 * Who is asking? Behind Vercel the platform sets x-forwarded-for, so the first address is the
 * real client. (On a host that does not overwrite this header it could be spoofed, so only
 * trust it on platforms that set it.)
 */
export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "anonymous";
}

export function checkRateLimit(request: Request, bucket: Bucket = "default"): LimitResult {
  if (process.env.RATE_LIMIT_DISABLED === "true") return { allowed: true, remaining: Infinity, retryAfterSeconds: 0 };

  const id = getClientId(request);
  const results = [limiters.minute.check(id), limiters.hour.check(id)];
  if (bucket === "video") results.push(limiters.video.check(`video:${id}`));

  const blocked = results.filter((r) => !r.allowed);
  if (blocked.length === 0) return { allowed: true, remaining: Math.min(...results.map((r) => r.remaining)), retryAfterSeconds: 0 };
  // If several limits tripped, the visitor must wait for the longest one.
  return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(...blocked.map((r) => r.retryAfterSeconds)) };
}

export function rateLimitMessage(retryAfterSeconds: number): string {
  return `You're going a bit fast. Please try again in ${formatWait(retryAfterSeconds)}.`;
}
