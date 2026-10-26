import { NextResponse } from "next/server";
import { getGeminiConfig, isGeminiConfigured } from "@/lib/llm/gemini";
import { budgetSnapshot } from "@/lib/limits/rate-limit";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getGeminiConfig();

  return NextResponse.json(
    {
      status: "ok",
      service: "nexus-ai",
      version: "3.0.0",
      time: new Date().toISOString(),
      features: {
        deterministicModules: true,
        geminiConfigured: isGeminiConfigured(),
        geminiEnabled: config.enabled,
        ragGeneration: (process.env.NEXUS_ENABLE_RAG_GENERATION ?? "true") !== "false",
      },
      budgets: {
        providerCallsToday: budgetSnapshot(400).used,
        providerCallLimit: 400,
        note: "Per-instance counters. The provider quota is the authoritative ceiling.",
      },
      limits: {
        geminiRequestBodyBytes: 24_000,
        maxPassages: 8,
        requestTimeoutMs: 18_000,
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
