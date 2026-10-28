"use client";

import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Callout, Panel } from "@/components/shared/ui";
import { buildIndex, searchHybrid } from "@/lib/retrieval/bm25";
import { chunkDocument, type Chunk } from "@/lib/retrieval/chunk";
import { formatNumber } from "@/lib/utils/format";

const DOCS = [
  {
    id: "doc-chain",
    title: "Chain basics",
    text: "A chain composes a prompt template, a model call and an output parser. LangChain chains are deterministic when the prompt and the retrieved context are fixed. Prompt templates use placeholders such as {context} and {question}.",
  },
  {
    id: "doc-memory",
    title: "Memory",
    text: "Memory stores previous turns so a chain can use context across requests. Conversation buffer memory keeps the full transcript, while summary memory compresses it. Memory must be bounded to avoid growing prompts.",
  },
  {
    id: "doc-retriever",
    title: "Retrievers",
    text: "A retriever returns relevant documents for a query. Lexical retrievers use BM25 or TF-IDF. Vector retrievers use embeddings. A retriever is usually the first step in a retrieval-augmented chain.",
  },
];

function buildChunks(): Chunk[] {
  return DOCS.flatMap((doc) => chunkDocument(doc.id, doc.title, doc.text, { size: 240, overlap: 40 }));
}

export function LangChainLab() {
  const corpus = useMemo(buildChunks, []);
  const index = useMemo(() => buildIndex(corpus), [corpus]);

  const [question, setQuestion] = useState("How do memory and retrievers fit into a chain?");
  const [template, setTemplate] = useState(
    "You are a concise assistant. Use the context to answer.\n\nContext:\n{context}\n\nQuestion: {question}\nAnswer:",
  );
  const [run, setRun] = useState<null | {
    prompt: string;
    retrieved: Array<{ title: string; score: number; text: string }>;
    answer: string;
  }>(null);

  function execute() {
    const retrieved = searchHybrid(index, question, 2);
    const context = retrieved
      .map((entry, i) => `[${i + 1}] ${entry.chunk.docTitle}: ${entry.chunk.text}`)
      .join("\n\n");
    const prompt = template.replace("{context}", context).replace("{question}", question);
    const answer = retrieved.length
      ? `Based on the retrieved context, ${retrieved[0].chunk.text}`
      : "I could not find a relevant passage in the current corpus.";
    setRun({
      prompt,
      retrieved: retrieved.map((entry) => ({
        title: entry.chunk.docTitle,
        score: entry.score,
        text: entry.chunk.text,
      })),
      answer,
    });
  }

  function reset() {
    setQuestion("How do memory and retrievers fit into a chain?");
    setTemplate(
      "You are a concise assistant. Use the context to answer.\n\nContext:\n{context}\n\nQuestion: {question}\nAnswer:",
    );
    setRun(null);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="LangChain-style" title="Chain configuration">
          <div className="grid gap-3">
            <label className="grid gap-1">
              <span className="label">Prompt template</span>
              <textarea
                className="input min-h-[140px] font-mono text-[12px]"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
              />
              <span className="fine">Use {"{context}"} and {"{question}"}.</span>
            </label>
            <label className="grid gap-1">
              <span className="label">Question</span>
              <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} />
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary flex-1" onClick={execute}>
                <Play className="h-4 w-4" aria-hidden />
                Run chain
              </button>
              <button type="button" className="btn" onClick={reset} aria-label="Reset">
                <RotateCcw className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </Panel>

        <Callout tone="info" title="What this teaches">
          A chain is data flow: template → retriever → prompt → output. LangChain wraps these steps in
          composable objects; this lab runs the same flow with plain functions so every step is inspectable.
        </Callout>
      </div>

      <div className="grid content-start gap-4">
        <Panel eyebrow="Trace" title="Execution result">
          {run ? (
            <div className="grid gap-4">
              <div>
                <p className="label">Retrieved context ({run.retrieved.length})</p>
                <div className="grid gap-2">
                  {run.retrieved.map((entry) => (
                    <div key={entry.title} className="rounded-xl border border-white/10 bg-ink-950/40 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slate-200">{entry.title}</p>
                        <span className="chip">score {formatNumber(entry.score, 3)}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{entry.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="label">Final prompt</p>
                <pre className="scroll-area rounded-xl border border-white/10 bg-ink-950/40 p-3 font-mono text-xs text-slate-300">
                  {run.prompt}
                </pre>
              </div>

              <div>
                <p className="label">Output</p>
                <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-3 text-sm text-emerald-100">
                  {run.answer}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-10 text-center">
              <p className="text-sm font-medium text-slate-300">No chain executed yet</p>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                Enter a question and press “Run chain”. The retriever, prompt and output are shown step by step.
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
