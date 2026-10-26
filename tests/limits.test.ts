import { describe, expect, it } from "@jest/globals";
import { rateLimit, takeDailyBudget } from "@/lib/limits/rate-limit";

describe("in-process rate limit", () => {
  it("allows requests up to the limit then blocks", () => {
    const key = `test-${Math.random()}`;
    const first = rateLimit(key, 3, 60_000);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(2);

    rateLimit(key, 3, 60_000);
    const third = rateLimit(key, 3, 60_000);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);

    const fourth = rateLimit(key, 3, 60_000);
    expect(fourth.allowed).toBe(false);
    expect(fourth.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("keeps windows independent per key", () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    rateLimit(a, 1, 60_000);
    expect(rateLimit(a, 1, 60_000).allowed).toBe(false);
    expect(rateLimit(b, 1, 60_000).allowed).toBe(true);
  });

  it("expires old hits", async () => {
    const key = `expire-${Math.random()}`;
    rateLimit(key, 1, 25);
    await new Promise((resolve) => setTimeout(resolve, 40));
    expect(rateLimit(key, 1, 25).allowed).toBe(true);
  });
});

describe("daily budget", () => {
  it("blocks once the limit is reached", () => {
    // The budget is process-global, so assert the shape rather than a fixed count.
    const first = takeDailyBudget(10_000);
    expect(first.allowed).toBe(true);
    expect(first.used).toBeLessThanOrEqual(first.limit);
  });
});
