import { tokenize } from "@/lib/nlp/tokenize";
import { tfidf } from "@/lib/nlp/tfidf";
import type { Chunk } from "./chunk";

/**
 * Lexical retrieval: BM25 as the primary scorer, optional TF-IDF cosine as a
 * second signal. Both are deterministic and need no embedding service.
 */

export type RetrievalMode = "bm25" | "tfidf" | "hybrid";

export type RetrievedChunk = {
  chunk: Chunk;
  score: number;
  bm25: number;
  cosine: number;
  matchedTerms: string[];
};

export type RetrievalIndex = {
  chunks: Chunk[];
  tokenised: string[][];
  documentFrequency: Map<string, number>;
  averageLength: number;
  tfidfVectors: number[][];
  vocabulary: Map<string, number>;
  idf: number[];
};

const K1 = 1.5;
const B = 0.75;

export function buildIndex(chunks: readonly Chunk[]): RetrievalIndex {
  const tokenised = chunks.map((chunk) =>
    tokenize(chunk.text, { lowercase: true, removeStopwords: true, minLength: 2 }),
  );

  const documentFrequency = new Map<string, number>();
  for (const tokens of tokenised) {
    for (const term of new Set(tokens)) {
      documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
    }
  }

  const averageLength =
    tokenised.reduce((sum, tokens) => sum + tokens.length, 0) / Math.max(1, tokenised.length);

  const tf = tfidf(chunks.map((chunk) => chunk.text), {
    lowercase: true,
    removeStopwords: true,
    minLength: 2,
  });

  return {
    chunks: chunks.slice(),
    tokenised,
    documentFrequency,
    averageLength,
    tfidfVectors: tf.vectors,
    vocabulary: new Map(tf.vocabulary.map((term, index) => [term, index])),
    idf: tf.idf,
  };
}

function bm25Idf(df: number, n: number): number {
  return Math.log(1 + (n - df + 0.5) / (df + 0.5));
}

export function searchBm25(
  index: RetrievalIndex,
  query: string,
  topK = 4,
): RetrievedChunk[] {
  const queryTokens = tokenize(query, { lowercase: true, removeStopwords: true, minLength: 2 });
  const n = index.chunks.length;
  if (n === 0 || queryTokens.length === 0) return [];

  const scores = index.tokenised.map((tokens, documentIndex) => {
    const length = tokens.length || 1;
    const counts = new Map<string, number>();
    for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);

    let score = 0;
    const matched: string[] = [];

    for (const term of new Set(queryTokens)) {
      const tf = counts.get(term) ?? 0;
      if (tf === 0) continue;
      const df = index.documentFrequency.get(term) ?? 0;
      const idf = bm25Idf(df, n);
      const denominator = tf + K1 * (1 - B + (B * length) / (index.averageLength || 1));
      score += idf * ((tf * (K1 + 1)) / denominator);
      matched.push(term);
    }

    return {
      chunk: index.chunks[documentIndex],
      bm25: score,
      cosine: 0,
      matchedTerms: matched,
      score,
    };
  });

  return scores
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function searchTfidf(
  index: RetrievalIndex,
  query: string,
  topK = 4,
): RetrievedChunk[] {
  const queryTokens = tokenize(query, { lowercase: true, removeStopwords: true, minLength: 2 });
  if (queryTokens.length === 0) return [];

  const counts = new Map<string, number>();
  for (const token of queryTokens) counts.set(token, (counts.get(token) ?? 0) + 1);

  const queryVector = new Array<number>(index.idf.length).fill(0);
  const matched: string[] = [];
  for (const [term, count] of counts) {
    const position = index.vocabulary.get(term);
    if (position === undefined) continue;
    queryVector[position] = count * index.idf[position];
    matched.push(term);
  }

  const norm = Math.sqrt(queryVector.reduce((sum, value) => sum + value * value, 0));
  if (norm === 0) return [];
  const normalisedQuery = queryVector.map((value) => value / norm);

  const results = index.chunks.map((chunk, i) => {
    const vector = index.tfidfVectors[i] ?? [];
    let cosine = 0;
    for (let d = 0; d < normalisedQuery.length; d++) {
      cosine += normalisedQuery[d] * (vector[d] ?? 0);
    }
    return { chunk, cosine, bm25: 0, score: cosine, matchedTerms: matched };
  });

  return results
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

/**
 * Hybrid lexical score. BM25 dominates (exact term evidence); TF-IDF cosine
 * contributes a length-normalised signal. Both are min-max normalised first.
 */
export function searchHybrid(
  index: RetrievalIndex,
  query: string,
  topK = 4,
  bm25Weight = 0.7,
): RetrievedChunk[] {
  const bm25 = searchBm25(index, query, Math.max(topK * 4, 12));
  const tfidfResults = searchTfidf(index, query, Math.max(topK * 4, 12));

  const cosineByChunk = new Map(tfidfResults.map((entry) => [entry.chunk.id, entry.cosine]));
  const maxBm25 = Math.max(...bm25.map((entry) => entry.bm25), 1e-9);
  const maxCosine = Math.max(...tfidfResults.map((entry) => entry.cosine), 1e-9);

  const merged = new Map<string, RetrievedChunk>();

  for (const entry of bm25) {
    merged.set(entry.chunk.id, {
      ...entry,
      bm25: entry.bm25 / maxBm25,
      cosine: (cosineByChunk.get(entry.chunk.id) ?? 0) / maxCosine,
      score: 0,
    });
  }

  for (const entry of tfidfResults) {
    if (merged.has(entry.chunk.id)) continue;
    merged.set(entry.chunk.id, {
      ...entry,
      bm25: 0,
      cosine: entry.cosine / maxCosine,
      matchedTerms: entry.matchedTerms,
    });
  }

  const results = [...merged.values()].map((entry) => ({
    ...entry,
    score: bm25Weight * entry.bm25 + (1 - bm25Weight) * entry.cosine,
  }));

  return results.sort((a, b) => b.score - a.score).slice(0, topK);
}

export function retrieve(
  index: RetrievalIndex,
  query: string,
  topK = 4,
  mode: RetrievalMode = "hybrid",
): RetrievedChunk[] {
  if (mode === "bm25") return searchBm25(index, query, topK);
  if (mode === "tfidf") return searchTfidf(index, query, topK);
  return searchHybrid(index, query, topK);
}
