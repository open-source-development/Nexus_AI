import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { groundedAnswer } from "@/lib/retrieval/grounded";
import { auditCitations } from "@/lib/retrieval/citations";
import { clientKey, rateLimit, takeDailyBudget } from "@/lib/limits/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BODY_LIMIT = 24_000;
const PER_CLIENT_LIMIT = 10;
const WINDOW_MS = 60_000;
const DAILY_BUDGET = 400;

const schema = z.object({
  question: z.string().trim().min(3).max(500),
  passages: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(20),
        text: z.string().trim().min(10).max(1500),
      }),
    )
    .min(1)
    .max(8),
});

export async function POST(request: Request) {
  const limit = rateLimit(`rag:${clientKey(request)}`, PER_CLIENT_LIMIT, WINDOW_MS);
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

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "Question and passages failed validation.", zodDetails(parsed.error));
  }

  const { question, passages } = parsed.data;
  const allowedIds = passages.map((passage) => passage.id);

  const budget = takeDailyBudget(DAILY_BUDGET);
  if (!budget.allowed) {
    return jsonError(429, "daily_budget_exhausted", "The daily request budget is exhausted. Try again later.");
  }

  const started = Date.now();
  const result = groundedAnswer(question, passages);
  const audit = auditCitations(result.text, allowedIds);

  return NextResponse.json(
    {
      answer: audit.cleanedText,
      method: "extractive",
      status: result.abstained ? "abstained" : "success",
      note: result.note,
      citations: audit.valid,
      invalidCitations: audit.invalid,
      citationOk: audit.ok,
      latencyMs: Date.now() - started,
    },
    { headers: { "Cache-Control": "no-store", "X-RateLimit-Remaining": String(limit.remaining) } },
  );
}
