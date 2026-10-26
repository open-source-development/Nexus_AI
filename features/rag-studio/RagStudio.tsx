"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { Callout, EmptyState, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { chunkDocument } from "@/lib/retrieval/chunk";
import { buildIndex, retrieve, type RetrievedChunk, type RetrievalMode } from "@/lib/retrieval/bm25";
import { formatBytes, formatNumber, formatPercent, truncate } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

type Document = {
  id: string;
  title: string;
  text: string;
  active: boolean;
  source: "sample" | "upload";
};

type AnswerResult = {
  answer: string;
  provider: "gemini" | "deterministic";
  model: string;
  status: "success" | "fallback";
  note?: string;
  citations: string[];
  invalidCitations: string[];
  citationOk: boolean;
  latencyMs?: number;
  usage?: { inputTokens?: number; outputTokens?: number };
};

const SAMPLE_DOCS = [
  { id: "doc-architecture", title: "nexus-architecture.md" },
  { id: "doc-policy", title: "gemini-policy.md" },
  { id: "doc-evaluation", title: "evaluation-plan.md" },
];

const SUGGESTED_QUESTIONS = [
  "How does the server behave when the API key is missing?",
  "Which retrieval metrics are reported?",
  "Does version one use a database?",
  "What happens when the provider quota is exhausted?",
  "How is leakage prevented during model training?",
];

const MAX_UPLOAD_BYTES = 120_000;

export function RagStudio() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [chunkSize, setChunkSize] = useState(520);
  const [overlap, setOverlap] = useState(80);
  const [query, setQuery] = useState(SUGGESTED_QUESTIONS[0]);
  const [mode, setMode] = useState<RetrievalMode>("hybrid");
  const [topK, setTopK] = useState(4);
  const [retrieved, setRetrieved] = useState<RetrievedChunk[] | null>(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [answer, setAnswer] = useState<AnswerResult | null>(null);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await Promise.all(
          SAMPLE_DOCS.map(async (doc) => {
            const response = await fetch(`/sample-data/documents/${doc.title}`);
            const text = await response.text();
            return { id: doc.id, title: doc.title, text, active: true, source: "sample" as const };
          }),
        );
        if (!cancelled) setDocuments(loaded);
      } catch {
        if (!cancelled) setError("Sample documents could not be loaded. Upload a .md or .txt file instead.");
      } finally {
        if (!cancelled) setLoadingDocs(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeDocs = useMemo(() => documents.filter((doc) => doc.active), [documents]);

  const chunks = useMemo(
    () =>
      activeDocs.flatMap((doc) =>
        chunkDocument(doc.id, doc.title, doc.text, { size: chunkSize, overlap, maxChunks: 40 }),
      ),
    [activeDocs, chunkSize, overlap],
  );

  const index = useMemo(() => buildIndex(chunks), [chunks]);

  const totalChars = activeDocs.reduce((sum, doc) => sum + doc.text.length, 0);

  function search() {
    setAnswer(null);
    setAnswerError(null);
    if (!query.trim() || chunks.length === 0) {
      setRetrieved([]);
      return;
    }
    setRetrieved(retrieve(index, query, topK, mode));
  }

  function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const remaining = 5 - documents.length;
    if (remaining <= 0) {
      setError("This demo holds at most five documents.");
      return;
    }

    let accepted = 0;
    for (const file of files.slice(0, remaining)) {
      if (file.size > MAX_UPLOAD_BYTES) {
        setError(`${file.name} is ${formatBytes(file.size)}; the limit is ${formatBytes(MAX_UPLOAD_BYTES)}.`);
        continue;
      }
      if (!/\.(txt|md|markdown)$/i.test(file.name)) {
        setError(`${file.name} is not a .txt or .md file. PDF extraction is intentionally out of scope.`);
        continue;
      }
      accepted += 1;
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result ?? "");
        setDocuments((current) => [
          ...current,
          {
            id: `upload-${Date.now()}-${current.length}`,
            title: file.name,
            text,
            active: true,
            source: "upload",
          },
        ]);
        setError(null);
      };
      reader.onerror = () => setError(`${file.name} could not be read.`);
      reader.readAsText(file);
    }

    if (accepted === 0) setError((current) => current ?? "No supported file was selected.");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function generateAnswer() {
    if (!retrieved || retrieved.length === 0) return;
    setAnswerLoading(true);
    setAnswerError(null);
    setAnswer(null);

    const passages = retrieved.slice(0, 4).map((entry, position) => ({
      id: `S${position + 1}`,
      text: entry.chunk.text,
    }));

    try {
      const response = await fetch("/api/rag/answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, passages }),
      });
      const payload = await response.json();
      if (!response.ok) {
        setAnswerError(payload?.error?.message ?? `Request failed with HTTP ${response.status}.`);
      } else {
        setAnswer(payload as AnswerResult);
      }
    } catch {
      setAnswerError("The answer request could not be sent.");
    } finally {
      setAnswerLoading(false);
    }
  }

  const evidenceMap = useMemo(() => {
    const map = new Map<string, RetrievedChunk>();
    (retrieved ?? []).slice(0, 4).forEach((entry, position) => {
      map.set(`S${position + 1}`, entry);
    });
    return map;
  }, [retrieved]);

  return (
    <div className="shell grid gap-4 py-6 xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel
          eyebrow="Corpus"
          title="Documents"
          actions={
            <button type="button" className="btn btn-sm" onClick={() => fileRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden />
              Add
            </button>
          }
          footer={
            <p className="fine">
              {activeDocs.length} active · {chunks.length} chunks · {formatNumber(totalChars, 0)} chars ·
              processed locally
            </p>
          }
        >
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.markdown,text/plain,text/markdown"
            className="sr-only"
            onChange={handleUpload}
            multiple
            aria-label="Upload documents"
          />

          {error ? (
            <Callout tone="warn" className="mb-3">
              {error}
            </Callout>
          ) : null}

          {loadingDocs ? <p className="muted">Loading sample documents…</p> : null}

          <div className="grid gap-1.5">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className={cn(
                  "flex items-start gap-2 rounded-lg border px-2.5 py-2",
                  doc.active ? "border-white/10 bg-ink-950/40" : "border-white/5 bg-transparent opacity-60",
                )}
              >
                <input
                  type="checkbox"
                  checked={doc.active}
                  onChange={() =>
                    setDocuments((current) =>
                      current.map((entry) =>
                        entry.id === doc.id ? { ...entry, active: !entry.active } : entry,
                      ),
                    )
                  }
                  className="mt-1 h-3.5 w-3.5 accent-[#38e8c8]"
                  aria-label={`Include ${doc.title}`}
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 truncate text-xs font-medium text-slate-200">
                    <FileText className="h-3 w-3 flex-none text-slate-500" aria-hidden />
                    {doc.title}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {formatBytes(doc.text.length)} · {doc.source}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDocuments((current) => current.filter((entry) => entry.id !== doc.id));
                    setRetrieved(null);
                    setAnswer(null);
                  }}
                  className="btn btn-ghost btn-sm px-1.5"
                  aria-label={`Remove ${doc.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {documents.length === 0 && !loadingDocs ? (
            <EmptyState title="No documents" body="Upload a .txt or .md file to build a local index." />
          ) : null}
        </Panel>

        <Panel eyebrow="Chunking" title="Index configuration">
          <label className="grid gap-1">
            <span className="label">Chunk size: {chunkSize} chars</span>
            <input
              type="range"
              min={240}
              max={900}
              step={40}
              value={chunkSize}
              onChange={(e) => {
                setChunkSize(Number(e.target.value));
                setRetrieved(null);
              }}
              className="w-full accent-[#38e8c8]"
            />
          </label>
          <label className="mt-2 grid gap-1">
            <span className="label">Overlap: {overlap} chars</span>
            <input
              type="range"
              min={0}
              max={200}
              step={20}
              value={overlap}
              onChange={(e) => {
                setOverlap(Number(e.target.value));
                setRetrieved(null);
              }}
              className="w-full accent-[#38e8c8]"
            />
          </label>
          <p className="fine mt-2">
            Overlap preserves sentences that straddle a boundary, at the cost of duplicate evidence.
          </p>
        </Panel>

        <Panel eyebrow="Retrieval" title="Query">
          <label htmlFor="question" className="label">
            Question
          </label>
          <textarea
            id="question"
            className="textarea min-h-[72px] text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="mt-1.5 flex flex-wrap gap-1">
            {SUGGESTED_QUESTIONS.slice(0, 3).map((question) => (
              <button
                key={question}
                type="button"
                className="chip max-w-full truncate hover:border-accent/40 hover:text-accent-soft"
                onClick={() => setQuery(question)}
                title={question}
              >
                {truncate(question, 32)}
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="mode" className="label">
                Scorer
              </label>
              <select
                id="mode"
                className="input"
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value as RetrievalMode);
                  setRetrieved(null);
                }}
              >
                <option value="hybrid">hybrid (BM25 + TF-IDF)</option>
                <option value="bm25">BM25</option>
                <option value="tfidf">TF-IDF cosine</option>
              </select>
            </div>
            <div>
              <label htmlFor="topk" className="label">
                Top-k: {topK}
              </label>
              <input
                id="topk"
                type="range"
                min={1}
                max={8}
                value={topK}
                onChange={(e) => {
                  setTopK(Number(e.target.value));
                  setRetrieved(null);
                }}
                className="mt-2 w-full accent-[#38e8c8]"
              />
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary mt-3 w-full"
            onClick={search}
            disabled={chunks.length === 0}
          >
            <Search className="h-3.5 w-3.5" aria-hidden />
            Retrieve passages
          </button>
        </Panel>
      </div>

      <div className="grid content-start gap-4">
        <MetricGrid cols={4}>
          <Metric label="Documents" value={activeDocs.length} />
          <Metric label="Chunks" value={chunks.length} tone="accent" />
          <Metric label="Vocabulary" value={index.vocabulary.size} />
          <Metric
            label="Avg chunk length"
            value={`${formatNumber(index.averageLength, 0)} tok`}
          />
        </MetricGrid>

        <Panel
          eyebrow="Evidence"
          title={retrieved ? `${retrieved.length} passages retrieved` : "Retrieved passages"}
          actions={
            retrieved && retrieved.length > 0 ? (
              <button type="button" className="btn btn-sm" onClick={generateAnswer} disabled={answerLoading}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                {answerLoading ? "Synthesising…" : "Grounded answer"}
              </button>
            ) : null
          }
        >
          {!retrieved ? (
            <EmptyState
              title="Ask a question to retrieve evidence"
              body="Retrieval runs entirely in your browser. The optional answer step sends only the top passages to the server route — never the whole corpus."
            />
          ) : null}

          {retrieved && retrieved.length === 0 ? (
            <EmptyState
              title="No passage matched"
              body="The lexical index found no shared terms. Try different vocabulary, or lower the stop-word filtering by using a shorter phrase."
            />
          ) : null}

          <div className="grid gap-2.5">
            {(retrieved ?? []).map((entry, position) => (
              <div key={entry.chunk.id} className="rounded-xl border border-white/10 bg-ink-950/40 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="chip chip-accent font-mono">S{position + 1}</span>
                    <span className="truncate text-xs font-medium text-slate-200">{entry.chunk.docTitle}</span>
                    <span className="chip">chunk {entry.chunk.index}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="fine">score {formatNumber(entry.score, 3)}</span>
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/5">
                      <span
                        className="block h-full rounded-full bg-gradient-to-r from-accent to-violet"
                        style={{ width: `${Math.max(3, Math.min(100, entry.score * 100))}%` }}
                      />
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-300">{entry.chunk.text}</p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  <span className="font-mono">{entry.chunk.id}</span>
                  <span>·</span>
                  <span>
                    bm25 {formatNumber(entry.bm25, 3)} · cosine {formatNumber(entry.cosine, 3)}
                  </span>
                  {entry.matchedTerms.length > 0 ? (
                    <>
                      <span>·</span>
                      <span>matched: {entry.matchedTerms.slice(0, 6).join(", ")}</span>
                    </>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {answerError ? (
          <Callout tone="danger" title="Answer request failed">
            {answerError}
          </Callout>
        ) : null}

        {answer ? (
          <Panel
            eyebrow="Synthesis"
            title="Grounded answer"
            actions={
              <span className={cn("chip", answer.provider === "gemini" ? "chip-accent" : "chip-violet")}>
                {answer.provider === "gemini" ? answer.model : "deterministic fallback"}
              </span>
            }
          >
            <div className="whitespace-pre-wrap rounded-xl border border-white/10 bg-ink-950/60 p-4 text-sm leading-relaxed text-slate-200">
              {answer.answer}
            </div>

            {answer.note ? (
              <Callout
                tone={answer.status === "fallback" ? "warn" : "info"}
                className="mt-3"
                title={answer.status === "fallback" ? "Fallback output" : "Provenance"}
              >
                {answer.note}
              </Callout>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="fine">Cited sources:</span>
              {answer.citations.length === 0 ? (
                <span className="chip border-amber/30 bg-amber/10 text-amber-200">none</span>
              ) : (
                answer.citations.map((id) => (
                  <span key={id} className="chip chip-accent font-mono">
                    {id} · {truncate(evidenceMap.get(id)?.chunk.docTitle ?? "unknown", 30)}
                  </span>
                ))
              )}
              <span className="fine ml-auto">
                citation audit:{" "}
                <span className={answer.citationOk ? "text-emerald-300" : "text-rose-300"}>
                  {answer.citationOk ? "all ids resolve" : `${answer.invalidCitations.length} invalid removed`}
                </span>
              </span>
            </div>

            <p className="fine mt-3">
              A valid citation proves the passage exists, not that the sentence is correct. Read the
              evidence above before trusting the claim.
            </p>
          </Panel>
        ) : null}

        <Callout tone="info" title="Why the lexical baseline comes first">
          BM25 and TF-IDF are measurable without a provider, cheap to run and easy to explain. If
          retrieval fails here, a better generator cannot fix it. Dense embeddings, reranking and
          knowledge graphs are P2 extensions, not prerequisites for an honest first release.
        </Callout>

        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <p className="eyebrow">Scoring detail</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              BM25 uses k₁ = 1.5 and b = 0.75. The hybrid score min-max normalises BM25 and cosine
              similarity, then weights them 0.7 / 0.3. Scores are relative, not probabilities.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <p className="eyebrow">Bounded by design</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Five documents, 120 KB each, 40 chunks per document and eight passages per answer call.
              Retrieval stays in the browser; only the four best passages reach the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
