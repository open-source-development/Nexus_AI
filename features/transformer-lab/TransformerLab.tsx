"use client";

import { useEffect, useMemo, useState } from "react";
import { Callout, Metric, MetricGrid, Panel } from "@/components/shared/ui";
import { runAttention, tokenizeForTransformer } from "@/lib/attention/transformer";
import { formatNumber, formatPercent } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const SAMPLE = "the cat sat on the warm mat because it was tired";

export function TransformerLab() {
  const [text, setText] = useState(SAMPLE);
  const [dim, setDim] = useState(32);
  const [heads, setHeads] = useState(4);
  const [seed, setSeed] = useState(11);
  const [causal, setCausal] = useState(true);
  const [head, setHead] = useState(0);
  const [queryIndex, setQueryIndex] = useState(4);

  const { tokens, truncated } = useMemo(() => tokenizeForTransformer(text, 14), [text]);

  const result = useMemo(
    () => runAttention(text, { dim, heads, seed, causal, maxTokens: 14 }),
    [text, dim, heads, seed, causal],
  );

  useEffect(() => {
    if (queryIndex > tokens.length - 1) setQueryIndex(Math.max(0, tokens.length - 1));
  }, [tokens.length, queryIndex]);

  useEffect(() => {
    if (head > heads - 1) setHead(0);
  }, [heads, head]);

  const headWeights = result.weights[head] ?? [];
  const queryRow = headWeights[queryIndex] ?? [];

  const ranked = useMemo(
    () =>
      queryRow
        .map((weight, index) => ({ token: tokens[index] ?? "", index, weight }))
        .sort((a, b) => b.weight - a.weight),
    [queryRow, tokens],
  );

  const entropy = useMemo(() => {
    const values = queryRow.filter((weight) => weight > 1e-9);
    if (values.length === 0) return 0;
    const total = -values.reduce((sum, weight) => sum + weight * Math.log(weight), 0);
    return total / Math.log(Math.max(2, values.length));
  }, [queryRow]);

  const concentration = ranked[0]?.weight ?? 0;
  const peCols = Math.min(dim, 16);

  return (
    <div className="shell grid gap-4 py-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
      <div className="grid content-start gap-4">
        <Panel eyebrow="Input" title="Sequence">
          <label htmlFor="sequence" className="label">
            Sentence (max 14 tokens)
          </label>
          <textarea
            id="sequence"
            className="textarea min-h-[86px] text-sm"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />
          <p className="fine mt-1">
            Tokenised into {tokens.length} tokens{truncated ? " (truncated)" : ""}. Punctuation is kept as
            its own token.
          </p>

          <div className="mt-3 grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="dim" className="label">
                  Model width
                </label>
                <select
                  id="dim"
                  className="input"
                  value={dim}
                  onChange={(e) => setDim(Number(e.target.value))}
                >
                  <option value={16}>16</option>
                  <option value={32}>32</option>
                  <option value={48}>48</option>
                  <option value={64}>64</option>
                </select>
              </div>
              <div>
                <label htmlFor="heads" className="label">
                  Heads
                </label>
                <select
                  id="heads"
                  className="input"
                  value={heads}
                  onChange={(e) => setHeads(Number(e.target.value))}
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={4}>4</option>
                  <option value={8}>8</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="seed" className="label">
                Projection seed
              </label>
              <input
                id="seed"
                type="number"
                className="input font-mono"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value) || 0)}
              />
              <p className="fine mt-1">
                W<sub>Q</sub>, W<sub>K</sub>, W<sub>V</sub>, W<sub>O</sub> are regenerated from this
                seed. They are not trained weights.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-white/10 bg-ink-950/40 px-2.5 py-2">
              <input
                type="checkbox"
                checked={causal}
                onChange={(e) => setCausal(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#38e8c8]"
              />
              <span className="text-xs leading-tight text-slate-300">
                Causal mask — a token may only attend to itself and earlier tokens
              </span>
            </label>
          </div>
        </Panel>

        <Callout tone="warn" title="Mechanism, not language understanding">
          These projections are fixed random matrices. The heatmaps show how attention distributes
          weight, not what a trained model would learn. A real transformer learns these matrices from
          data — which is exactly why its public behaviour cannot be inferred from this demo.
        </Callout>

        <MetricGrid cols={2}>
          <Metric label="Sequence length" value={tokens.length} />
          <Metric label="Head width" value={result.headDim} />
          <Metric label="Attention drop" value={formatPercent(1 - concentration, 0)} />
          <Metric label="Query entropy" value={formatNumber(entropy, 2)} hint="0 = focused, 1 = uniform" />
        </MetricGrid>
      </div>

      <div className="grid content-start gap-4">
        <Panel
          eyebrow="Tokens"
          title="Token IDs and embeddings"
          actions={<span className="chip">{tokens.length} × {dim}</span>}
        >
          <div className="flex flex-wrap gap-1.5">
            {tokens.map((token, index) => (
              <button
                key={`${token}-${index}`}
                type="button"
                onClick={() => setQueryIndex(index)}
                className={cn(
                  "rounded-lg border px-2 py-1 text-left transition",
                  queryIndex === index
                    ? "border-accent/50 bg-accent/10 text-accent-soft"
                    : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20",
                )}
                title={result.embeddings[index]?.slice(0, 6).map((v) => formatNumber(v, 2)).join(", ")}
              >
                <span className="block font-mono text-xs">{token}</span>
                <span className="block text-[10px] text-slate-500">pos {index}</span>
              </button>
            ))}
          </div>
          <p className="fine mt-2">
            Embeddings are deterministic per token + seed and are not trained. Positional encoding is
            sinusoidal and added to the token vector.
          </p>
        </Panel>

        <Panel
          eyebrow="Attention"
          title="Scaled dot-product weights"
          actions={
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-ink-950/50 p-1">
              {Array.from({ length: heads }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setHead(index)}
                  className={cn("tab", head === index && "tab-active")}
                >
                  H{index + 1}
                </button>
              ))}
            </div>
          }
        >
          {tokens.length === 0 ? (
            <p className="muted">Type a sentence to compute attention.</p>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
                <div>
                  <p className="fine mb-2">Rows = query token · columns = key token</p>
                  <div className="scroll-area overflow-x-auto">
                    <div className="inline-block min-w-full">
                      <div
                        className="grid gap-px"
                        style={{ gridTemplateColumns: `5.5rem repeat(${tokens.length}, minmax(1.4rem, 1fr))` }}
                      >
                        <div />
                        {tokens.map((token, index) => (
                          <div
                            key={`col-${index}`}
                            className="truncate px-0.5 pb-1 text-center font-mono text-[9px] text-slate-500"
                            title={token}
                          >
                            {token}
                          </div>
                        ))}

                        {tokens.map((token, row) => (
                          <div key={`row-${row}`} className="contents">
                            <button
                              type="button"
                              onClick={() => setQueryIndex(row)}
                              className={cn(
                                "truncate pr-1.5 text-right font-mono text-[10px]",
                                queryIndex === row ? "text-accent-soft" : "text-slate-400",
                              )}
                              title={token}
                            >
                              {row}: {token}
                            </button>
                            {tokens.map((_, col) => {
                              const weight = headWeights[row]?.[col] ?? 0;
                              return (
                                <div
                                  key={`cell-${row}-${col}`}
                                  title={`${token} → ${tokens[col]}: ${formatNumber(weight, 3)}`}
                                  className={cn(
                                    "aspect-square rounded-[2px] border border-black/20",
                                    row === queryIndex && "ring-1 ring-white/30",
                                  )}
                                  style={{
                                    backgroundColor: `rgba(56, 232, 200, ${0.05 + weight * 0.95})`,
                                  }}
                                />
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="fine mt-2">
                    {causal
                      ? "Upper triangle is masked, so each row sums to 1 over the visible prefix."
                      : "No mask: every token can attend to every other token."}
                  </p>
                </div>

                <div>
                  <label htmlFor="query-token" className="label">
                    Query token
                  </label>
                  <select
                    id="query-token"
                    className="input"
                    value={queryIndex}
                    onChange={(e) => setQueryIndex(Number(e.target.value))}
                  >
                    {tokens.map((token, index) => (
                      <option key={`${token}-${index}`} value={index}>
                        {index}: {token}
                      </option>
                    ))}
                  </select>

                  <p className="fine mb-1 mt-3">Attention received</p>
                  <div className="grid gap-1.5">
                    {ranked.slice(0, 6).map((entry) => (
                      <div key={entry.index} className="grid grid-cols-[4.5rem_1fr_2.5rem] items-center gap-1.5">
                        <span className="truncate font-mono text-[11px] text-slate-300" title={entry.token}>
                          {entry.token}
                        </span>
                        <span className="h-1.5 overflow-hidden rounded-full bg-white/5">
                          <span
                            className="block h-full rounded-full bg-gradient-to-r from-accent to-violet"
                            style={{ width: `${Math.max(2, entry.weight * 100)}%` }}
                          />
                        </span>
                        <span className="text-right font-mono text-[10px] text-slate-400">
                          {formatNumber(entry.weight, 3)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {(["queries", "keys", "values"] as const).map((kind) => (
                  <div key={kind} className="rounded-xl border border-white/10 bg-ink-950/40 p-2.5">
                    <p className="text-[11px] uppercase tracking-wide text-slate-500">
                      {kind === "queries" ? "Q" : kind === "keys" ? "K" : "V"} · token {queryIndex}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1 font-mono text-[10px]">
                      {(result[kind][queryIndex] ?? []).slice(0, 8).map((value, index) => (
                        <span key={index} className="rounded bg-white/5 px-1.5 py-0.5 text-slate-300">
                          {formatNumber(value, 2)}
                        </span>
                      ))}
                    </div>
                    <p className="mt-1 text-[10px] text-slate-600">first 8 of {dim} dimensions</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>

        <Panel eyebrow="Positional encoding" title="Sinusoidal PE surface">
          <div className="scroll-area overflow-x-auto">
            <div
              className="grid gap-px"
              style={{ gridTemplateColumns: `2rem repeat(${peCols}, minmax(0.7rem, 1fr))` }}
            >
              <div />
              {Array.from({ length: peCols }, (_, d) => (
                <div key={`d-${d}`} className="text-center font-mono text-[9px] text-slate-600">
                  {d}
                </div>
              ))}
              {result.positional.map((row, position) => (
                <div key={`p-${position}`} className="contents">
                  <div className="pr-1 text-right font-mono text-[9px] text-slate-600">{position}</div>
                  {row.slice(0, peCols).map((value, d) => (
                    <div
                      key={`pe-${position}-${d}`}
                      className="aspect-square rounded-[1px]"
                      title={`pos ${position}, dim ${d}: ${formatNumber(value, 3)}`}
                      style={{
                        backgroundColor:
                          value >= 0
                            ? `rgba(56, 232, 200, ${0.08 + Math.abs(value) * 0.8})`
                            : `rgba(139, 123, 255, ${0.08 + Math.abs(value) * 0.8})`,
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="fine mt-2">
            Alternating sine/cosine pairs at geometrically spaced frequencies give every position a
            unique signature without any learned parameters.
          </p>
        </Panel>
      </div>
    </div>
  );
}
