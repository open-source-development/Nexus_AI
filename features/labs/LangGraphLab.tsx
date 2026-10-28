"use client";

import { useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Callout, Panel } from "@/components/shared/ui";

type NodeName = "start" | "classify" | "retrieve" | "generate" | "fallback" | "end";

type State = {
  question: string;
  category: "retrieval" | "direct" | "unknown";
  context: string;
  answer: string;
};

type Step = { node: NodeName; state: State; note: string };

const NODES: Array<{ id: NodeName; label: string; description: string }> = [
  { id: "start", label: "Start", description: "Receive the input state." },
  { id: "classify", label: "Classify", description: "Route by intent." },
  { id: "retrieve", label: "Retrieve", description: "Fetch supporting context." },
  { id: "generate", label: "Generate", description: "Write the answer." },
  { id: "fallback", label: "Fallback", description: "Handle unknown intent." },
  { id: "end", label: "End", description: "Return the final state." },
];

export function LangGraphLab() {
  const [question, setQuestion] = useState("How does retrieval work in a graph workflow?");
  const [steps, setSteps] = useState<Step[]>([]);

  function execute() {
    const trace: Step[] = [];
    let state: State = { question, category: "unknown", context: "", answer: "" };

    const push = (node: NodeName, note: string) => {
      trace.push({ node, state: { ...state }, note });
    };

    push("start", "Initial state received");
    state = { ...state, category: "unknown" };
    push("classify", "Intent classified");

    const looksLikeQuestion = /how|what|why|explain|retrieval|graph/i.test(question);
    state = {
      ...state,
      category: looksLikeQuestion ? "retrieval" : "direct",
    };
    push("classify", `Routed as ${state.category}`);

    if (state.category === "retrieval") {
      state = {
        ...state,
        context:
          "LangGraph runs a stateful graph of nodes. Conditional edges choose the next node from the current state, and checkpoints make runs resumable.",
      };
      push("retrieve", "Context attached from knowledge store");
      state = {
        ...state,
        answer: `Using the retrieved context: ${state.context}`,
      };
      push("generate", "Answer generated from context");
    } else {
      state = {
        ...state,
        answer: "This is a direct answer. No retrieval step was needed for the classified intent.",
      };
      push("fallback", "Direct response path");
    }

    push("end", "Final state returned");
    setSteps(trace);
  }

  function reset() {
    setQuestion("How does retrieval work in a graph workflow?");
    setSteps([]);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="LangGraph-style" title="Graph input">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Question</span>
              <textarea
                className="input min-h-[90px]"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={execute}>
                <Play className="h-4 w-4" aria-hidden />
                Run graph
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset">
                <RotateCcw className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </Panel>

        <Panel eyebrow="Topology" title="Nodes">
          <div className="grid gap-2">
            {NODES.map((node) => (
              <div key={node.id} className="rounded-lg border border-white/10 bg-ink-950/40 px-3 py-2">
                <p className="text-xs font-medium text-slate-200">{node.label}</p>
                <p className="text-[11px] text-slate-500">{node.description}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="grid content-start gap-4">
        <Panel eyebrow="Execution" title="State transitions">
          {steps.length ? (
            <div className="grid gap-3">
              {steps.map((step, index) => (
                <div key={`${step.node}-${index}`} className="rounded-xl border border-white/10 bg-ink-950/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="chip chip-accent">{index + 1}. {step.node}</span>
                    <span className="text-[11px] text-slate-500">{step.note}</span>
                  </div>
                  <pre className="mt-2 overflow-x-auto text-[11px] leading-relaxed text-slate-300">
                    {JSON.stringify(step.state, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-300">No graph run yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                Run the graph to see the state after each node and the conditional route taken.
              </p>
            </div>
          )}
        </Panel>

        <Callout tone="info" title="What this teaches">
          LangGraph models workflows as a graph of nodes over a shared state. Conditional edges inspect the
          state and choose the next node; checkpoints let a run pause and resume.
        </Callout>
      </div>
    </div>
  );
}
