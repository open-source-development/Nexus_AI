import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { textStats, tokenize, wordFrequencies } from "@/lib/nlp/tokenize";
import { clientKey, rateLimit } from "@/lib/limits/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  text: z.string().max(20_000),
  options: z
    .object({
      lowercase: z.boolean().optional(),
      removeStopwords: z.boolean().optional(),
      keepNumbers: z.boolean().optional(),
      minLength: z.number().int().min(1).max(12).optional(),
      foldDiacritics: z.boolean().optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  const limit = rateLimit(`nlp:${clientKey(request)}`, 40, 60_000);
  if (!limit.allowed) {
    return jsonError(429, "rate_limited", "Too many requests. Try again shortly.");
  }

  const body = await readJsonBody(request, 32_000);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "Text failed validation.", zodDetails(parsed.error));
  }

  const tokens = tokenize(parsed.data.text, parsed.data.options ?? {});
  const stats = textStats(parsed.data.text, tokens);
  const frequencies = wordFrequencies(tokens).slice(0, 50);

  return NextResponse.json({
    tokens: tokens.slice(0, 500),
    tokenCount: tokens.length,
    truncated: tokens.length > 500,
    stats,
    frequencies,
  });
}
