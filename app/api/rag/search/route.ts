import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, readJsonBody, zodDetails } from "@/lib/api/http";
import { chunkDocument } from "@/lib/retrieval/chunk";
import { buildIndex, retrieve, type RetrievalMode } from "@/lib/retrieval/bm25";
import { clientKey, rateLimit } from "@/lib/limits/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  query: z.string().trim().min(2).max(300),
  mode: z.enum(["bm25", "tfidf", "hybrid"]).default("hybrid"),
  topK: z.number().int().min(1).max(10).default(4),
  documents: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(40),
        title: z.string().trim().max(120).default("Untitled"),
        text: z.string().trim().min(20).max(20_000),
      }),
    )
    .min(1)
    .max(5),
});

export async function POST(request: Request) {
  const limit = rateLimit(`rag-search:${clientKey(request)}`, 30, 60_000);
  if (!limit.allowed) {
    return jsonError(429, "rate_limited", "Too many requests. Try again shortly.");
  }

  const body = await readJsonBody(request, 120_000);
  if (!body.ok) return body.response;

  const parsed = schema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(400, "invalid_request", "The retrieval request failed validation.", zodDetails(parsed.error));
  }

  const { query, mode, topK, documents } = parsed.data;

  const chunks = documents.flatMap((document) =>
    chunkDocument(document.id, document.title, document.text, { size: 520, overlap: 80, maxChunks: 40 }),
  );

  if (chunks.length === 0) {
    return NextResponse.json({ query, mode, results: [], chunkCount: 0 });
  }

  const index = buildIndex(chunks);
  const results = retrieve(index, query, topK, mode as RetrievalMode);

  return NextResponse.json(
    {
      query,
      mode,
      chunkCount: chunks.length,
      results: results.map((entry) => ({
        id: entry.chunk.id,
        docId: entry.chunk.docId,
        docTitle: entry.chunk.docTitle,
        index: entry.chunk.index,
        text: entry.chunk.text,
        score: entry.score,
        bm25: entry.bm25,
        cosine: entry.cosine,
        matchedTerms: entry.matchedTerms,
      })),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
