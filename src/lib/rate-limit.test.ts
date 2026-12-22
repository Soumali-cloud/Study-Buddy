import { describe, expect, it } from "vitest";
import { createRateLimiter, formatWait } from "./rate-limit";

const MIN = 60_000;

describe("createRateLimiter", () => {
  it("allows requests up to the limit, then blocks", () => {
    const limiter = createRateLimiter({ limit: 3, windowMs: MIN });
    const results = [0, 1, 2, 3].map((i) => limiter.check("a", 1000 + i));
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    expect(results[0].remaining).toBe(2);
    expect(results[2].remaining).toBe(0);
  });

  it("reports how long until a slot frees up", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN });
    limiter.check("a", 0);
    expect(limiter.check("a", 10_000).retryAfterSeconds).toBe(50);
  });

  it("lets the visitor back in once the window has passed", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN });
    limiter.check("a", 0);
    expect(limiter.check("a", MIN - 1).allowed).toBe(false);
    expect(limiter.check("a", MIN + 1).allowed).toBe(true);
  });

  it("slides: old hits expire one at a time", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: MIN });
    limiter.check("a", 0);
    limiter.check("a", 30_000);
    expect(limiter.check("a", 40_000).allowed).toBe(false);
    // The hit at t=0 has expired, the one at t=30s has not.
    expect(limiter.check("a", MIN + 1).allowed).toBe(true);
    expect(limiter.check("a", MIN + 2).allowed).toBe(false);
  });

  it("keeps separate counts per visitor", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN });
    expect(limiter.check("a", 0).allowed).toBe(true);
    expect(limiter.check("b", 0).allowed).toBe(true);
    expect(limiter.check("a", 1).allowed).toBe(false);
  });

  it("does not count blocked requests against the visitor", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN });
    limiter.check("a", 0);
    for (let t = 1; t < 20; t++) limiter.check("a", t * 1000); // hammering while blocked
    expect(limiter.check("a", MIN + 1).allowed).toBe(true);
  });

  it("caps memory by evicting the least recently used key", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN, maxKeys: 2 });
    limiter.check("a", 0);
    limiter.check("b", 1);
    limiter.check("c", 2); // evicts "a"
    expect(limiter.check("a", 3).allowed).toBe(true); // forgotten, so allowed again
    expect(limiter.check("c", 4).allowed).toBe(false); // still tracked
  });

  it("reset clears all state", () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: MIN });
    limiter.check("a", 0);
    limiter.reset();
    expect(limiter.check("a", 1).allowed).toBe(true);
  });
});

describe("formatWait", () => {
  it.each([
    [1, "1 second"],
    [45, "45 seconds"],
    [60, "1 minute"],
    [61, "2 minutes"],
    [600, "10 minutes"],
  ])("formats %i seconds as %s", (seconds, label) => {
    expect(formatWait(seconds)).toBe(label);
  });
});
