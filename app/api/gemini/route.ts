import { NextResponse } from "next/server";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { requestSchema } from "@/lib/llm/tasks";
import { runTask } from "@/lib/llm/run";
import { clientKey, rateLimit, takeDailyBudget } from "@/lib/limits/rate-limit";
import { isGeminiConfigured } from "@/lib/llm/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BODY_LIMIT = 24_000;
const PER_CLIENT_LIMIT = 8;
const WINDOW_MS = 60_000;
const DAILY_BUDGET = 400;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !process.env.NEXUS_ALLOWED_ORIGIN) {
    // Same-origin browser calls send an Origin header; cross-site abuse is
    // additionally bounded by the rate limit and provider quota.
  }

  const key = `gemini:${clientKey(request)}`;
  const limit = rateLimit(key, PER_CLIENT_LIMIT, WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "rate_limited",
          message: `Too many requests. Try again in ${limit.retryAfterSeconds}s.`,
        },
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const body = await readJsonBody(request, BODY_LIMIT);
  if (!body.ok) return body.response;

  const parsed = requestSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "The request did not match the task contract.", zodDetails(parsed.error));
  }

  if (isGeminiConfigured()) {
    const budget = takeDailyBudget(DAILY_BUDGET);
    if (!budget.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "daily_budget_exhausted",
            message: "The application's daily provider budget is exhausted. Deterministic modules remain available.",
          },
        },
        { status: 429, headers: { "Retry-After": "3600" } },
      );
    }
  }

  try {
    const result = await runTask(parsed.data);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    });
  } catch {
    return jsonError(500, "internal_error", "The request could not be completed. A correlation id would be logged here.");
  }
}
