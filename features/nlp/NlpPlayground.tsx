"use client";

import { useMemo, useState } from "react";
import { Copy, RotateCcw, Wand2 } from "lucide-react";
import { Panel, Metric, MetricGrid, Callout } from "@/components/shared/ui";
import { Tabs, TabPanel, type TabItem } from "@/components/shared/Tabs";
import {
  longestTokens,
  ngramFrequencies,
  sentences,
  textStats,
  tokenize,
  wordFrequencies,
  type TokenizeOptions,
} from "@/lib/nlp/tokenize";
import { cosineSimilarity, tfidf } from "@/lib/nlp/tfidf";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const SAMPLE_A = `NEXUS AI is a modular research laboratory. The laboratory studies natural language processing, information retrieval and machine learning. Every experiment is reproducible because the random seed and the train/test split are recorded. Retrieval-augmented generation combines a lexical index with a generative model, and each generated sentence should be traceable to a retrieved passage.`;

const SAMPLE_B = `Retrieval-augmented generation uses a lexical index to find relevant passages before a generative model writes an answer. The answer should cite the retrieved evidence. Reproducibility depends on deterministic tokenization, recorded seeds and explicit evaluation data.`;

type TabId = "tokens" | "freq" | "ngrams" | "bow" | "tfidf";

const TABS: TabItem<TabId>[] = [
  { id: "tokens", label: "Tokens" },
  { id: "freq", label: "Frequencies" },
  { id: "ngrams", label: "N-grams" },
  { id: "bow", label: "Bag of words" },
  { id: "tfidf", label: "TF-IDF" },
];

function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label
      className="flex cursor-pointer items-start gap-2 rounded-lg border border-white/10 bg-ink-950/40 px-2.5 py-2"
      title={hint}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-3.5 w-3.5 accent-[#38e8c8]"
      />
      <span className="text-xs leading-tight text-slate-300">{label}</span>
    </label>
  );
}

function Bars({
  rows,
  max,
  suffix,
}: {
  rows: Array<{ label: string; value: number }>;
  max: number;
  suffix?: string;
}) {
  return (
    <div className="grid gap-1.5">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-2">
          <span className="truncate font-mono text-xs text-slate-300" title={row.label}>
            {row.label}
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-white/5">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-accent to-violet"
              style={{ width: `${max > 0 ? Math.max(2, (row.value / max) * 100) : 0}%` }}
            />
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            {formatNumber(row.value, suffix === "%" ? 1 : 0)}
            {suffix === "%" ? "%" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

export function NlpPlayground() {
  const [text, setText] = useState(SAMPLE_A);
  const [other, setOther] = useState(SAMPLE_B);
  const [tab, setTab] = useState<TabId>("tokens");
  const [n, setN] = useState(2);
  const [copied, setCopied] = useState(false);

  const [options, setOptions] = useState<Required<TokenizeOptions>>({
    lowercase: true,
    removeStopwords: false,
    keepNumbers: true,
    minLength: 1,
    foldDiacritics: false,
  });

  const tokens = useMemo(() => tokenize(text, options), [text, options]);
  const stats = useMemo(() => textStats(text, tokens), [text, tokens]);
  const frequencies = useMemo(() => wordFrequencies(tokens), [tokens]);
  const grams = useMemo(() => ngramFrequencies(tokens, n), [tokens, n]);
  const sentenceList = useMemo(() => sentences(text), [text]);

  const corpus = useMemo(() => tfidf([text, other], options), [text, other, options]);
  const similarity = useMemo(
    () => cosineSimilarity(corpus.vectors[0] ?? [], corpus.vectors[1] ?? []),
    [corpus],
  );

  const shared = useMemo(() => {
    const [a, b] = corpus.counts;
    return corpus.vocabulary
      .map((term, i) => ({ term, a: a[i], b: b[i] }))
      .filter((entry) => entry.a > 0 && entry.b > 0)
      .sort((x, y) => y.a + y.b - (x.a + x.b))
      .slice(0, 12);
  }, [corpus]);

  const topTfidf = useMemo(() => {
    const row = corpus.vectors[0] ?? [];
    const counts = corpus.counts[0] ?? [];
    return corpus.vocabulary
      .map((term, i) => ({ term, weight: row[i], count: counts[i], idf: corpus.idf[i] }))
      .filter((entry) => entry.count > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 10);
  }, [corpus]);

  const maxFreq = frequencies[0]?.count ?? 1;
  const maxGram = grams[0]?.count ?? 1;
  const maxTfidf = topTfidf[0]?.weight ?? 1;

  async function copyJson() {
    const payload = {
      options,
      stats,
      topTokens: frequencies.slice(0, 20),
      ngrams: { n, top: grams.slice(0, 20) },
      tfidf: {
        vocabularySize: corpus.vocabulary.length,
        cosineSimilarity: similarity,
        terms: topTfidf,
      },
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function reset() {
    setText(SAMPLE_A);
    setOther(SAMPLE_B);
    setOptions({
      lowercase: true,
      removeStopwords: false,
      keepNumbers: true,
      minLength: 1,
      foldDiacritics: false,
    });
    setN(2);
  }

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="grid gap-4">
        <Panel
          eyebrow="Input"
          title="Document A"
          actions={
            <>
              <button type="button" className="btn btn-sm" onClick={() => setText(SAMPLE_A)}>
                <Wand2 className="h-3.5 w-3.5" aria-hidden />
                Sample
              </button>
              <button type="button" className="btn btn-sm" onClick={reset}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                Reset
              </button>
            </>
          }
          footer={
            <p className="fine">
              {stats.characters} characters · {stats.tokens} tokens · {sentenceList.length} sentences
            </p>
          }
        >
          <label htmlFor="doc-a" className="sr-only">
            Document A
          </label>
          <textarea
            id="doc-a"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="textarea"
            spellCheck={false}
            placeholder="Paste text to analyse…"
          />
        </Panel>

        <Panel eyebrow="Tokenization" title="Options">
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle
              label="Lowercase"
              checked={options.lowercase}
              onChange={(v) => setOptions((o) => ({ ...o, lowercase: v }))}
              hint="Applied before matching, so 'NEXUS' and 'nexus' are the same token."
            />
            <Toggle
              label="Remove stop words"
              checked={options.removeStopwords}
              onChange={(v) => setOptions((o) => ({ ...o, removeStopwords: v }))}
              hint="Uses a fixed English stop-word list."
            />
            <Toggle
              label="Keep numbers"
              checked={options.keepNumbers}
              onChange={(v) => setOptions((o) => ({ ...o, keepNumbers: v }))}
            />
            <Toggle
              label="Fold diacritics"
              checked={options.foldDiacritics}
              onChange={(v) => setOptions((o) => ({ ...o, foldDiacritics: v }))}
              hint="Normalises café → cafe using NFD decomposition."
            />
            <label className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-ink-950/40 px-2.5 py-2 sm:col-span-2">
              <span className="text-xs text-slate-300">Minimum token length</span>
              <input
                type="number"
                min={1}
                max={12}
                value={options.minLength}
                onChange={(e) =>
                  setOptions((o) => ({
                    ...o,
                    minLength: Math.max(1, Math.min(12, Number(e.target.value) || 1)),
                  }))
                }
                className="w-16 rounded-md border border-white/10 bg-ink-950 px-2 py-1 text-right font-mono text-xs"
              />
            </label>
          </div>
          <p className="fine mt-3">
            Unicode-aware matcher: <code className="font-mono text-slate-400">\p{"{L}"}[\p{"{L}"}\p{"{M}"}&apos;’]*|\p{"{N}"}+</code>
          </p>
        </Panel>

        <MetricGrid cols={4}>
          <Metric label="Tokens" value={stats.tokens} />
          <Metric label="Vocabulary" value={stats.vocabulary} tone="accent" />
          <Metric label="Avg word len" value={formatNumber(stats.avgWordLength, 2)} />
          <Metric label="Lexical diversity" value={formatPercent(stats.lexicalDiversity, 0)} />
        </MetricGrid>
      </div>

      <div className="grid content-start gap-4">
        <Panel
          eyebrow="Analysis"
          title="Deterministic pipeline"
          actions={
            <button type="button" className="btn btn-sm" onClick={copyJson}>
              <Copy className="h-3.5 w-3.5" aria-hidden />
              {copied ? "Copied" : "Copy JSON"}
            </button>
          }
          bodyClassName="p-4 sm:p-5"
        >
          <Tabs items={TABS} value={tab} onChange={setTab} />

          <div className="mt-4 min-h-[19rem]">
            {tab === "tokens" ? (
              <TabPanel>
                {tokens.length === 0 ? (
                  <p className="muted">No tokens match the current options.</p>
                ) : (
                  <div className="scroll-area flex max-h-[19rem] flex-wrap gap-1.5">
                    {tokens.map((token, i) => (
                      <span
                        key={`${token}-${i}`}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-slate-300"
                      >
                        {token}
                      </span>
                    ))}
                  </div>
                )}
                <p className="fine mt-3">
                  Longest tokens: {longestTokens(tokens, 6).join(", ") || "—"}
                </p>
              </TabPanel>
            ) : null}

            {tab === "freq" ? (
              <TabPanel>
                <p className="fine mb-2">Top 20 by raw count</p>
                <Bars
                  rows={frequencies.slice(0, 20).map((f) => ({ label: f.token, value: f.count }))}
                  max={maxFreq}
                />
              </TabPanel>
            ) : null}

            {tab === "ngrams" ? (
              <TabPanel>
                <div className="mb-3 flex items-center gap-2">
                  <span className="fine">n =</span>
                  {[2, 3, 4].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setN(value)}
                      className={cn("btn btn-sm", n === value && "border-accent/40 bg-accent/10 text-accent-soft")}
                    >
                      {value}
                    </button>
                  ))}
                  <span className="fine ml-auto">{grams.length} unique</span>
                </div>
                <Bars
                  rows={grams.slice(0, 15).map((g) => ({ label: g.token, value: g.count }))}
                  max={maxGram}
                />
              </TabPanel>
            ) : null}

            {tab === "bow" ? (
              <TabPanel>
                <p className="fine mb-2">
                  Vocabulary of {corpus.vocabulary.length} terms across A + B. Sparse counts shown for the
                  first 24 terms.
                </p>
                <div className="scroll-area max-h-[17rem]">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Term</th>
                        <th className="text-right">A</th>
                        <th className="text-right">B</th>
                      </tr>
                    </thead>
                    <tbody>
                      {corpus.vocabulary.slice(0, 24).map((term, i) => (
                        <tr key={term}>
                          <td className="font-mono text-xs">{term}</td>
                          <td className="text-right font-mono text-xs">{corpus.counts[0][i]}</td>
                          <td className="text-right font-mono text-xs">{corpus.counts[1][i]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabPanel>
            ) : null}

            {tab === "tfidf" ? (
              <TabPanel>
                <label htmlFor="doc-b" className="label">
                  Document B (corpus comparison)
                </label>
                <textarea
                  id="doc-b"
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                  className="textarea mb-3 min-h-[86px] text-xs"
                  spellCheck={false}
                />

                <div className="mb-3 grid gap-2 sm:grid-cols-3">
                  <Metric label="Cosine similarity" value={formatNumber(similarity, 3)} tone="accent" />
                  <Metric label="Shared terms" value={shared.length} />
                  <Metric label="Vocabulary" value={corpus.vocabulary.length} />
                </div>

                <p className="fine mb-2">Top terms in A by L2-normalised tf-idf weight</p>
                <Bars
                  rows={topTfidf.map((t) => ({ label: t.term, value: Number((t.weight * 100).toFixed(1)) }))}
                  max={maxTfidf * 100}
                  suffix="%"
                />
              </TabPanel>
            ) : null}
          </div>
        </Panel>

        <Callout tone="info" title="What this model does not do">
          TF-IDF treats tokens as independent. It cannot resolve synonyms, word order or negation —
          “not good” and “good” share the token <em>good</em>. That limitation is exactly why the RAG
          module reports retrieval scores instead of pretending retrieval is understanding.
        </Callout>
      </div>
    </div>
  );
}
