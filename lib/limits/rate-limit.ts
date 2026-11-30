/**
 * In-process rate limiting.
 *
 * Honest limitation: serverless instances are ephemeral and horizontally
 * scaled, so this counter is per instance, not global. It raises the cost of
 * casual abuse and demonstrates the control; a production deployment would
 * need a shared store (Redis/KV) if the endpoint were public and expensive.
 * The daily budget is the hard ceiling for a single instance.
 */

type Bucket = { hits: number[] };

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { hits: [] };
  const recent = bucket.hits.filter((timestamp) => now - timestamp < windowMs);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    buckets.set(key, { hits: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)),
    };
  }

  recent.push(now);
  buckets.set(key, { hits: recent });

  if (buckets.size > 5000) {
    for (const [entryKey, entry] of buckets) {
      if (entry.hits.every((timestamp) => now - timestamp > windowMs)) buckets.delete(entryKey);
    }
  }

  return { allowed: true, remaining: Math.max(0, limit - recent.length), retryAfterSeconds: 0 };
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "anonymous";
}

// ------------------------------------------------------------------ budget

let budgetDate = new Date().toISOString().slice(0, 10);
let budgetUsed = 0;

export function takeDailyBudget(limit: number): { allowed: boolean; used: number; limit: number } {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== budgetDate) {
    budgetDate = today;
    budgetUsed = 0;
  }
  if (budgetUsed >= limit) return { allowed: false, used: budgetUsed, limit };
  budgetUsed += 1;
  return { allowed: true, used: budgetUsed, limit };
}

export function budgetSnapshot(limit: number): { used: number; limit: number } {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== budgetDate) return { used: 0, limit };
  return { used: budgetUsed, limit };
}
