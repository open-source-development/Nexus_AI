import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { runTask } from "@/lib/llm/run";
import { auditCitations } from "@/lib/retrieval/citations";
import { clientKey, rateLimit, takeDailyBudget } from "@/lib/limits/rate-limit";
import { isGeminiConfigured } from "@/lib/llm/gemini";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const limit = rateLimit(`rag:${clientKey(request)}`, 10, 60_000);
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

  const body = await readJsonBody(request, 24_000);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "Question and passages failed validation.", zodDetails(parsed.error));
  }

  const { question, passages } = parsed.data;
  const allowedIds = passages.map((passage) => passage.id);

  if (isGeminiConfigured()) {
    const budget = takeDailyBudget(400);
    if (!budget.allowed) {
      return jsonError(429, "daily_budget_exhausted", "The daily provider budget is exhausted.");
    }
  }

  const result = await runTask({
    task: "grounded_answer",
    input: { question, passages },
  });

  const audit = auditCitations(result.text, allowedIds);

  return NextResponse.json(
    {
      answer: audit.cleanedText,
      provider: result.provider,
      model: result.model,
      status: result.status,
      note: result.note,
      citations: audit.valid,
      invalidCitations: audit.invalid,
      citationOk: audit.ok,
      usage: result.usage,
      latencyMs: result.latencyMs,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
