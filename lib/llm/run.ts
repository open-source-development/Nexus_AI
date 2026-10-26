import { getGeminiConfig, createGeminiProvider } from "./gemini";
import { buildPrompt, type RequestBody } from "./tasks";
import {
  fallbackExplanation,
  fallbackExtraction,
  fallbackGroundedAnswer,
  fallbackSummary,
} from "./fallback";
import { ProviderError, type LlmResult } from "./types";

function fallbackFor(body: RequestBody): { text: string; note: string } {
  switch (body.task) {
    case "explain_concept":
      return fallbackExplanation(body.input.concept, body.input.length);
    case "summarise":
      return fallbackSummary(body.input.text, body.input.maxSentences);
    case "extract_structured":
      return fallbackExtraction(body.input.text, body.input.fields);
    case "grounded_answer":
      return fallbackGroundedAnswer(body.input.question, body.input.passages);
  }
}

function fallbackResult(body: RequestBody, note: string): LlmResult {
  const fallback = fallbackFor(body);
  return {
    text: fallback.text,
    provider: "deterministic",
    model: "deterministic-v1",
    status: "fallback",
    note: `${note} ${fallback.note}`.trim(),
  };
}

/**
 * Runs one allowlisted task. A provider failure never throws to the caller — it
 * degrades to the labelled deterministic fallback so the rest of the site keeps
 * working. Only validation (400) and quota (429) are surfaced as errors.
 */
export async function runTask(body: RequestBody): Promise<LlmResult> {
  const config = getGeminiConfig();

  if (!config.enabled) {
    return fallbackResult(body, "Generation is disabled by server configuration (NEXUS_ENABLE_GEMINI=false).");
  }

  if (!config.apiKey) {
    return fallbackResult(body, "No GEMINI_API_KEY is configured on the server.");
  }

  const spec = buildPrompt(body);
  if (body.task === "grounded_answer" && (process.env.NEXUS_ENABLE_RAG_GENERATION ?? "true") === "false") {
    return fallbackResult(body, "Grounded generation is disabled by server configuration.");
  }

  const started = Date.now();

  try {
    const provider = createGeminiProvider(config.apiKey, config.model);
    const output = await provider.generateText({
      systemInstruction: spec.systemInstruction,
      userPrompt: spec.userPrompt,
      maxOutputTokens: spec.maxOutputTokens,
      temperature: spec.temperature,
      responseMimeType: spec.responseMimeType,
    });

    return {
      text: output.text,
      provider: "gemini",
      model: output.model,
      status: "success",
      usage: output.usage,
      latencyMs: Date.now() - started,
    };
  } catch (error) {
    if (error instanceof ProviderError) {
      const label =
        error.code === "rate_limit"
          ? "Provider quota is exhausted right now."
          : error.code === "timeout"
            ? "The provider timed out."
            : error.code === "safety"
              ? "The provider blocked the response."
              : "The provider is unavailable.";
      return fallbackResult(body, `${label} Showing the deterministic fallback instead.`);
    }
    return fallbackResult(body, "An unexpected provider error occurred.");
  }
}
