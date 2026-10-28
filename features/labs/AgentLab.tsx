"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Callout, Panel } from "@/components/shared/ui";
import { formatNumber } from "@/lib/utils/format";

type ToolName = "calculator" | "lookup" | "summarise";

type TraceEntry = {
  step: number;
  thought: string;
  action: ToolName | "final";
  input: string;
  output: string;
};

const FACTS: Record<string, string> = {
  langchain:
    "LangChain is a framework for composing prompts, retrievers, tools and memory into chains.",
  langgraph:
    "LangGraph models an agent workflow as a stateful graph with nodes and conditional edges.",
  keras:
    "Keras is a high-level neural-network API with layers, models, callbacks and compile/fit.",
  tensorflow:
    "TensorFlow is a library for tensors, automatic differentiation and graph execution.",
  rag: "RAG retrieves relevant passages before generating an answer, so the answer can cite evidence.",
};

function evaluateArithmetic(expression: string): string {
  const cleaned = expression.replace(/[^0-9+\-*/().\s]/g, "");
  if (!cleaned.trim()) throw new Error("No arithmetic expression found.");
  // A tiny, explicit evaluator: no eval(), no arbitrary code.
  let index = 0;
  const tokens: Array<number | string> = [];
  while (index < cleaned.length) {
    const char = cleaned[index];
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (/[0-9.]/.test(char)) {
      let number = "";
      while (index < cleaned.length && /[0-9.]/.test(cleaned[index])) {
        number += cleaned[index];
        index += 1;
      }
      tokens.push(Number(number));
      continue;
    }
    if ("+-*/()".includes(char)) {
      tokens.push(char);
      index += 1;
      continue;
    }
    index += 1;
  }
  let position = 0;
  const parseExpression = (): number => {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const op = tokens[position++];
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  };
  const parseTerm = (): number => {
    let value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const op = tokens[position++];
      const right = parseFactor();
      value = op === "*" ? value * right : value / right;
    }
    return value;
  };
  const parseFactor = (): number => {
    if (tokens[position] === "(") {
      position++;
      const value = parseExpression();
      if (tokens[position] !== ")") throw new Error("Unbalanced parentheses.");
      position++;
      return value;
    }
    const token = tokens[position++];
    if (typeof token !== "number" || !Number.isFinite(token)) throw new Error("Invalid number.");
    return token;
  };
  const result = parseExpression();
  if (position !== tokens.length) throw new Error("Could not parse the expression.");
  return formatNumber(result, 4);
}

function summarise(text: string): string {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  return sentences.slice(0, 2).join(" ");
}

export function AgentLab({ mode = "agentic" }: { mode?: "agentic" | "agents" }) {
  const [task, setTask] = useState(
    mode === "agentic"
      ? "Plan a short answer: what is LangGraph and how does it relate to agents?"
      : "Use the calculator tool to compute 18 * 4 + 6, then explain the result.",
  );
  const [trace, setTrace] = useState<TraceEntry[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function execute() {
    setError(null);
    setAnswer(null);
    const entries: TraceEntry[] = [];
    const lower = task.toLowerCase();

    try {
      if (/[0-9]/.test(task) && /[+\-*/]/.test(task)) {
        const expression =
          task.match(/[0-9]+(?:\s*[+\-*/]\s*[0-9]+)+/)?.[0] ?? task;
        entries.push({
          step: 1,
          thought: "The task contains arithmetic, so use the calculator tool.",
          action: "calculator",
          input: expression,
          output: "",
        });
        const output = evaluateArithmetic(expression);
        entries[0].output = output;
        entries.push({
          step: 2,
          thought: "The tool returned a number. Wrap it in a short explanation.",
          action: "final",
          input: output,
          output: `The computed result is ${output}.`,
        });
        setAnswer(`The computed result is ${output}.`);
      } else if (/summar/i.test(lower)) {
        entries.push({
          step: 1,
          thought: "The task asks for a summary, so use the summarise tool.",
          action: "summarise",
          input: task,
          output: "",
        });
        const output = summarise(task);
        entries[0].output = output;
        entries.push({
          step: 2,
          thought: "The summary is ready.",
          action: "final",
          input: output,
          output,
        });
        setAnswer(output);
      } else {
        const key = Object.keys(FACTS).find((term) => lower.includes(term));
        entries.push({
          step: 1,
          thought: key
            ? `The task mentions “${key}”, so look it up in the knowledge base.`
            : "No calculator or explicit tool was requested, so use the knowledge base.",
          action: "lookup",
          input: key ?? task,
          output: "",
        });
        const fact = key ? FACTS[key] : "No matching fact was found in the knowledge base.";
        entries[0].output = fact;
        entries.push({
          step: 2,
          thought: "Reflect on whether the observation answers the task.",
          action: "final",
          input: fact,
          output: fact,
        });
        setAnswer(fact);
      }
      setTrace(entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The agent could not complete the task.");
      setTrace(entries);
    }
  }

  function reset() {
    setTask(
      mode === "agentic"
        ? "Plan a short answer: what is LangGraph and how does it relate to agents?"
        : "Use the calculator tool to compute 18 * 4 + 6, then explain the result.",
    );
    setTrace([]);
    setAnswer(null);
    setError(null);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow={mode === "agentic" ? "Agentic AI" : "AI Agents"} title="Task">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Instruction</span>
              <textarea
                className="input min-h-[110px]"
                value={task}
                onChange={(e) => setTask(e.target.value)}
              />
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={execute}>
                <Play className="h-4 w-4" aria-hidden />
                Run agent
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset">
                <RotateCcw className="h-4 w-4" aria-hidden />
              </button>
            </div>
            {error ? <Callout tone="danger" title="Agent stopped">{error}</Callout> : null}
          </div>
        </Panel>

        <Panel eyebrow="Tools" title="Available tools">
          <ul className="grid gap-2 text-sm text-slate-300">
            <li><span className="font-mono text-xs text-accent-soft">calculator</span> — safe arithmetic, no eval.</li>
            <li><span className="font-mono text-xs text-accent-soft">lookup</span> — small deterministic knowledge base.</li>
            <li><span className="font-mono text-xs text-accent-soft">summarise</span> — extract the first sentences.</li>
          </ul>
        </Panel>

        <Callout tone="info" title="What this teaches">
          An agent loop is plan → act → observe → reflect → answer. Every step is recorded so the
          behaviour is auditable rather than hidden behind a single prompt.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        <Panel eyebrow="Trace" title="Agent run">
          {trace.length ? (
            <div className="grid gap-3">
              {trace.map((entry) => (
                <div key={entry.step} className="rounded-xl border border-white/10 bg-ink-950/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="chip chip-accent">step {entry.step}</span>
                    <span className="chip">{entry.action}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{entry.thought}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">input: {entry.input}</p>
                  <p className="mt-1 text-xs text-slate-300">observation: {entry.output}</p>
                </div>
              ))}
              {answer ? (
                <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3 text-sm text-emerald-100">
                  <p className="font-medium">Final answer</p>
                  <p className="mt-1">{answer}</p>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-300">No agent run yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                Give the agent an instruction and press “Run agent” to see the plan, tool call and observation.
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
