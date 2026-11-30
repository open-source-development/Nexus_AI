import { NextResponse } from "next/server";
import { budgetSnapshot } from "@/lib/limits/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "nexus-ai",
      version: "3.0.0",
      time: new Date().toISOString(),
      features: {
        deterministicModules: true,
        browserCompute: true,
        lexicalRetrieval: true,
        extractiveAnswers: true,
        citationAudit: true,
      },
      budgets: {
        requestsToday: budgetSnapshot(400).used,
        requestLimit: 400,
        note: "Per-instance counters. Each server instance enforces its own budget.",
      },
      limits: {
        answerRequestBodyBytes: 24_000,
        maxPassages: 8,
        retrievalRequestBodyBytes: 120_000,
        profileRequestBodyBytes: 200_000,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
