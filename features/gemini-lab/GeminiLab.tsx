"use client";

import { useState } from "react";
import { Copy, Play, Sparkles } from "lucide-react";
import { Callout, CodeBlock, EmptyState, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { formatNumber } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type Task = "explain_concept" | "summarise" | "extract_structured";

type ApiResult = {
  text: string;
  provider: "gemini" | "deterministic";
  model: string;
  status: "success" | "fallback";
  note?: string;
  usage?: { inputTokens?: number; outputTokens?: number };
  latencyMs?: number;
};

const TASK_LABELS: Array<{ id: Task; label: string; hint: string }> = [
  { id: "explain_concept", label: "Explain a concept", hint: "Bounded explanatory answer + limitation" },
  { id: "summarise", label: "Summarise", hint: "Faithful summary of supplied text" },
  { id: "extract_structured", label: "Extract JSON", hint: "Schema-shaped extraction with nulls" },
];

const CONCEPT_CHIPS = ["TF-IDF", "retrieval-augmented generation", "attention", "overfitting", "cross-validation"];

const SAMPLE_TEXT = `NEXUS AI separates deterministic computation from generative output. Tokenisation, TF-IDF, CSV profiling, regression and attention all run in the browser, so a visitor can inspect every intermediate value. The generative layer is optional and isolated behind a server route that holds the API key. When the provider is unavailable, the route returns a labelled deterministic fallback instead of failing. The deployment targets a free tier, so inputs are bounded, outputs are capped and heavy training runs locally rather than on the public request path.`;

const SAMPLE_INVOICE = `Invoice INV-2026-0142 issued on 2026-03-14. Customer: Northwind Analytics Ltd. Total amount: 1,240.50 EUR. Due date: 2026-04-13. Description: annual data-platform support.`;

export function GeminiLab() {
  const [task, setTask] = useState<Task>("explain_concept");
  const [concept, setConcept] = useState("retrieval-augmented generation");
  const [audience, setAudience] = useState<"beginner" | "intermediate" | "expert">("beginner");
  const [length, setLength] = useState<"short" | "medium">("short");
  const [text, setText] = useState(SAMPLE_TEXT);
  const [maxSentences, setMaxSentences] = useState(3);
  const [invoice, setInvoice] = useState(SAMPLE_INVOICE);
  const [fields, setFields] = useState("invoice_id, customer, total_amount, due_date");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function buildBody() {
    if (task === "explain_concept") {
      return { task, input: { concept, audience, length } };
    }
    if (task === "summarise") {
      return { task, input: { text, maxSentences } };
    }
    return {
      task,
      input: {
        text: invoice,
        fields: fields
          .split(",")
          .map((field) => field.trim())
          .filter(Boolean),
      },
    };
  }

  async function run() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildBody()),
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error?.message ?? `Request failed with HTTP ${response.status}.`);
      } else {
        setResult(payload as ApiResult);
      }
    } catch {
      setError("The request could not be sent. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const prettyText =
    task === "extract_structured" && result
      ? (() => {
          try {
            return JSON.stringify(JSON.parse(result.text), null, 2);
          } catch {
            return result.text;
          }
        })()
      : result?.text ?? "";

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="Task registry" title="Allowlisted task">
          <div className="grid gap-1.5">
            {TASK_LABELS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTask(item.id);
                  setResult(null);
                  setError(null);
                }}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left transition",
                  task === item.id
                    ? "border-accent/40 bg-accent/10"
                    : "border-white/10 bg-white/[0.02] hover:border-white/20",
                )}
              >
                <span className={cn("block text-sm font-medium", task === item.id ? "text-accent-soft" : "text-slate-200")}>
                  {item.label}
                </span>
                <span className="block text-[11px] text-slate-500">{item.hint}</span>
              </button>
            ))}
          </div>
          <p className="fine mt-2">
            The client cannot send a system prompt, a model name or a tool call. Only these fields are
            accepted.
          </p>
        </Panel>

        <Panel eyebrow="Input" title={TASK_LABELS.find((t) => t.id === task)?.label ?? "Input"}>
          {task === "explain_concept" ? (
            <div className="grid gap-3">
              <div>
                <label htmlFor="concept" className="label">
                  Concept
                </label>
                <input
                  id="concept"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className="input"
                  maxLength={120}
                />
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {CONCEPT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className="chip hover:border-accent/40 hover:text-accent-soft"
                      onClick={() => setConcept(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="audience" className="label">
                    Audience
                  </label>
                  <select
                    id="audience"
                    className="input"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as typeof audience)}
                  >
                    <option value="beginner">beginner</option>
                    <option value="intermediate">intermediate</option>
                    <option value="expert">expert</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="length" className="label">
                    Length
                  </label>
                  <select
                    id="length"
                    className="input"
                    value={length}
                    onChange={(e) => setLength(e.target.value as typeof length)}
                  >
                    <option value="short">short</option>
                    <option value="medium">medium</option>
                  </select>
                </div>
              </div>
            </div>
          ) : null}

          {task === "summarise" ? (
            <div className="grid gap-3">
              <div>
                <label htmlFor="source" className="label">
                  Source text ({text.length} / 4000)
                </label>
                <textarea
                  id="source"
                  className="textarea min-h-[180px]"
                  value={text}
                  onChange={(e) => setText(e.target.value.slice(0, 4000))}
                />
              </div>
              <div>
                <label htmlFor="sentences" className="label">
                  Max sentences: {maxSentences}
                </label>
                <input
                  id="sentences"
                  type="range"
                  min={1}
                  max={6}
                  value={maxSentences}
                  onChange={(e) => setMaxSentences(Number(e.target.value))}
                  className="w-full accent-[#38e8c8]"
                />
              </div>
            </div>
          ) : null}

          {task === "extract_structured" ? (
            <div className="grid gap-3">
              <div>
                <label htmlFor="invoice" className="label">
                  Document
                </label>
                <textarea
                  id="invoice"
                  className="textarea min-h-[140px]"
                  value={invoice}
                  onChange={(e) => setInvoice(e.target.value.slice(0, 4000))}
                />
              </div>
              <div>
                <label htmlFor="fields" className="label">
                  Fields (comma separated, max 6)
                </label>
                <input
                  id="fields"
                  className="input font-mono text-xs"
                  value={fields}
                  onChange={(e) => setFields(e.target.value)}
                />
                <p className="fine mt-1">Missing values must come back as null, not invented.</p>
              </div>
            </div>
          ) : null}

          <button type="button" className="btn btn-primary mt-4 w-full" onClick={run} disabled={loading}>
            <Play className="h-3.5 w-3.5" aria-hidden />
            {loading ? "Calling server route…" : "Run task"}
          </button>
        </Panel>

        <Callout tone="info" title="Where the key lives">
          <code className="font-mono text-xs">GEMINI_API_KEY</code> is read only inside the route
          handler. There is no <code className="font-mono text-xs">NEXT_PUBLIC_</code> variant, and the
          response never echoes credentials. Without a key, every task still returns a labelled
          fallback.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        <Panel
          eyebrow="Output"
          title="Server response"
          actions={
            result ? (
              <button type="button" className="btn btn-sm" onClick={copyResult}>
                <Copy className="h-3.5 w-3.5" aria-hidden />
                {copied ? "Copied" : "Copy"}
              </button>
            ) : null
          }
        >
          {error ? (
            <Callout tone="danger" title="Request rejected">
              {error}
            </Callout>
          ) : null}

          {!result && !error ? (
            <EmptyState
              title="No output yet"
              body="Run a task to see the provider identity, model, latency and token usage alongside the text. Fallback output is labelled."
            />
          ) : null}

          {result ? (
            <>
              <MetricGrid cols={4}>
                <Metric
                  label="Provider"
                  value={result.provider === "gemini" ? "Gemini" : "Deterministic"}
                  tone={result.provider === "gemini" ? "accent" : "warn"}
                />
                <Metric label="Model" value={<span className="text-sm">{result.model}</span>} />
                <Metric
                  label="Latency"
                  value={result.latencyMs ? `${formatNumber(result.latencyMs, 0)} ms` : "—"}
                />
                <Metric
                  label="Tokens"
                  value={
                    result.usage?.inputTokens || result.usage?.outputTokens
                      ? `${result.usage?.inputTokens ?? "?"} → ${result.usage?.outputTokens ?? "?"}`
                      : "not reported"
                  }
                />
              </MetricGrid>

              {result.note ? (
                <Callout
                  tone={result.status === "fallback" ? "warn" : "ok"}
                  className="mt-3"
                  title={result.status === "fallback" ? "Deterministic fallback" : "Generated by the provider"}
                >
                  {result.note}
                </Callout>
              ) : (
                <Callout tone="ok" className="mt-3" title="Generated by the provider">
                  This text was produced by {result.model}. It can be wrong; verify any factual claim.
                </Callout>
              )}

              <div className="mt-4">
                <p className="eyebrow mb-1.5">
                  {task === "extract_structured" ? "Structured output" : "Answer"}
                </p>
                {task === "extract_structured" ? (
                  <CodeBlock className="max-h-[22rem] whitespace-pre-wrap">{prettyText}</CodeBlock>
                ) : (
                  <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-ink-950/60 p-4 text-sm leading-relaxed text-slate-200">
                    {result.text}
                  </div>
                )}
              </div>

              <details className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-3">
                <summary className="cursor-pointer text-xs text-slate-400">Raw JSON response</summary>
                <pre className="scroll-area mt-2 max-h-64 overflow-auto font-mono text-[11px] text-slate-400">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </>
          ) : null}
        </Panel>

        <Panel eyebrow="Guardrails" title="What the route enforces">
          <ul className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
            {[
              "Schema validation with Zod before any provider call",
              "24 KB request-body ceiling and 4,000-character source cap",
              "8 requests per minute per client (per instance)",
              "400 provider calls per day, per instance",
              "18-second provider timeout with no retry storm",
              "Provider failures degrade to a labelled fallback",
              "No model name, system prompt or tool call from the client",
              "No secrets, prompts or document text written to logs",
            ].map((item) => (
              <li key={item} className="flex gap-2 rounded-lg border border-white/5 bg-white/[0.02] px-2.5 py-1.5 text-xs">
                <Sparkles className="mt-0.5 h-3 w-3 flex-none text-accent/70" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
