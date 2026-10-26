import {
  ProviderError,
  type GenerationInput,
  type LLMProvider,
  type ProviderName,
  type Usage,
} from "./types";

/**
 * Gemini adapter — server-side only.
 *
 * The key is read from process.env.GEMINI_API_KEY inside the route handler
 * process. It is never imported by a client component and never returned to
 * the browser. We call the REST endpoint directly so the dependency surface
 * stays small; the payload shape is the documented generateContent shape.
 */

const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export function getGeminiConfig(): { apiKey: string | null; model: string; enabled: boolean } {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || null;
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const enabled = (process.env.NEXUS_ENABLE_GEMINI ?? "true").toLowerCase() !== "false";
  return { apiKey, model, enabled };
}

export function isGeminiConfigured(): boolean {
  const { apiKey, enabled } = getGeminiConfig();
  return Boolean(apiKey) && enabled;
}

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };
};

export function createGeminiProvider(apiKey: string, model: string): LLMProvider {
  const name: ProviderName = "gemini";

  return {
    name,
    model,
    async generateText(input: GenerationInput) {
      const url = `${API_BASE}/${encodeURIComponent(model)}:generateContent`;

      const body = {
        systemInstruction: { parts: [{ text: input.systemInstruction }] },
        contents: [{ role: "user", parts: [{ text: input.userPrompt }] }],
        generationConfig: {
          maxOutputTokens: input.maxOutputTokens,
          temperature: input.temperature ?? 0.3,
          ...(input.responseMimeType === "application/json"
            ? { responseMimeType: "application/json" }
            : {}),
        },
        safetySettings: [
          { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
          { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
        ],
      };

      let response: Response;
      try {
        response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(18_000),
          cache: "no-store",
        });
      } catch (error) {
        if (error instanceof Error && error.name === "TimeoutError") {
          throw new ProviderError("timeout", "The provider did not respond within 18 seconds.");
        }
        throw new ProviderError("unavailable", "Could not reach the provider.");
      }

      if (response.status === 429) {
        throw new ProviderError("rate_limit", "The provider quota is exhausted for now.");
      }
      if (response.status === 401 || response.status === 403) {
        throw new ProviderError("auth", "The provider rejected the server credentials.");
      }
      if (response.status >= 500) {
        throw new ProviderError("unavailable", "The provider is temporarily unavailable.");
      }
      if (!response.ok) {
        throw new ProviderError("malformed", `Provider returned HTTP ${response.status}.`);
      }

      let payload: GeminiResponse;
      try {
        payload = (await response.json()) as GeminiResponse;
      } catch {
        throw new ProviderError("malformed", "The provider response was not valid JSON.");
      }

      if (payload.promptFeedback?.blockReason) {
        throw new ProviderError("safety", `Request blocked by safety policy (${payload.promptFeedback.blockReason}).`);
      }

      const candidate = payload.candidates?.[0];
      const text = candidate?.content?.parts?.map((part) => part.text ?? "").join("").trim();

      if (!text) {
        if (candidate?.finishReason === "SAFETY") {
          throw new ProviderError("safety", "The response was blocked by safety policy.");
        }
        throw new ProviderError("malformed", "The provider returned an empty completion.");
      }

      const usage: Usage = {
        inputTokens: payload.usageMetadata?.promptTokenCount,
        outputTokens: payload.usageMetadata?.candidatesTokenCount,
      };

      return { text, provider: name, model, usage };
    },
  };
}
