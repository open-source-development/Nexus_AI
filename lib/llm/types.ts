/** Shared types for the optional generative layer. */

export const LLM_TASK_IDS = [
  "explain_concept",
  "summarise",
  "extract_structured",
  "grounded_answer",
] as const;

export type LlmTaskId = (typeof LLM_TASK_IDS)[number];

export type ProviderName = "gemini" | "deterministic";

export type Usage = {
  inputTokens?: number;
  outputTokens?: number;
};

export type LlmResult = {
  text: string;
  provider: ProviderName;
  model: string;
  status: "success" | "fallback";
  usage?: Usage;
  /** Human-readable reason when the deterministic fallback was used. */
  note?: string;
  citations?: string[];
  latencyMs?: number;
};

export type GenerationInput = {
  systemInstruction: string;
  userPrompt: string;
  maxOutputTokens: number;
  temperature?: number;
  /** Ask the provider for application/json when the task needs structure. */
  responseMimeType?: "text/plain" | "application/json";
};

export interface LLMProvider {
  readonly name: ProviderName;
  readonly model: string;
  generateText(input: GenerationInput): Promise<{
    text: string;
    provider: ProviderName;
    model: string;
    usage?: Usage;
  }>;
}

export class ProviderError extends Error {
  readonly code:
    | "not_configured"
    | "auth"
    | "rate_limit"
    | "timeout"
    | "safety"
    | "unavailable"
    | "malformed";

  constructor(code: ProviderError["code"], message: string) {
    super(message);
    this.name = "ProviderError";
    this.code = code;
  }
}

export const ERROR_STATUS: Record<ProviderError["code"], number> = {
  not_configured: 503,
  auth: 502,
  rate_limit: 429,
  timeout: 504,
  safety: 422,
  unavailable: 503,
  malformed: 502,
};
