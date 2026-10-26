import { tokenize, type TokenizeOptions } from "./tokenize";

/**
 * Vector-space text representations.
 *
 * TF-IDF uses the smoothed inverse document frequency
 *
 *   idf(t) = ln((1 + N) / (1 + df(t))) + 1
 *
 * and L2-normalised document vectors, so cosine similarity is a plain dot
 * product. Values are reproducible: no random state is involved.
 */

export type BowResult = {
  vocabulary: string[];
  counts: number[][];
  documentTokens: string[][];
};

export type TfidfResult = BowResult & {
  idf: number[];
  /** L2-normalised tf-idf vectors (used for cosine similarity). */
  vectors: number[][];
  /** Row-major document frequency per term. */
  documentFrequency: number[];
};

export function bagOfWords(docs: readonly string[], options: TokenizeOptions = {}): BowResult {
  const documentTokens = docs.map((doc) => tokenize(doc, options));
  const vocabulary = [...new Set(documentTokens.flat())].sort((a, b) => a.localeCompare(b));

  const index = new Map(vocabulary.map((term, i) => [term, i]));
  const counts = documentTokens.map((tokens) => {
    const row = new Array<number>(vocabulary.length).fill(0);
    for (const token of tokens) {
      const i = index.get(token);
      if (i !== undefined) row[i] += 1;
    }
    return row;
  });

  return { vocabulary, counts, documentTokens };
}

export function tfidf(docs: readonly string[], options: TokenizeOptions = {}): TfidfResult {
  const bow = bagOfWords(docs, options);
  const nDocs = docs.length || 1;

  const documentFrequency = bow.vocabulary.map((_, termIndex) =>
    bow.counts.reduce((df, row) => df + (row[termIndex] > 0 ? 1 : 0), 0),
  );

  const idf = documentFrequency.map((df) => Math.log((1 + nDocs) / (1 + df)) + 1);

  const vectors = bow.counts.map((row) => {
    const weighted = row.map((count, i) => count * idf[i]);
    const norm = Math.sqrt(weighted.reduce((sum, v) => sum + v * v, 0));
    return norm > 0 ? weighted.map((v) => v / norm) : weighted;
  });

  return { ...bow, idf, documentFrequency, vectors };
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export type SimilarityResult = {
  score: number;
  sharedTerms: Array<{ term: string; a: number; b: number }>;
  onlyA: string[];
  onlyB: string[];
};

/** Cosine similarity of two raw texts evaluated in a shared two-document space. */
export function compareTexts(
  textA: string,
  textB: string,
  options: TokenizeOptions = {},
): SimilarityResult {
  const result = tfidf([textA, textB], options);
  const [vecA, vecB] = result.vectors;
  const [rowA, rowB] = result.counts;

  const sharedTerms = result.vocabulary
    .map((term, i) => ({ term, a: rowA[i], b: rowB[i] }))
    .filter((entry) => entry.a > 0 && entry.b > 0)
    .sort((x, y) => y.a + y.b - (x.a + x.b));

  return {
    score: cosineSimilarity(vecA, vecB),
    sharedTerms,
    onlyA: result.vocabulary.filter((_, i) => rowA[i] > 0 && rowB[i] === 0),
    onlyB: result.vocabulary.filter((_, i) => rowB[i] > 0 && rowA[i] === 0),
  };
}

export type TopTerm = { term: string; weight: number; count: number; idf: number };

/** Highest-weighted terms for a single document inside a corpus. */
export function topTerms(docs: readonly string[], docIndex: number, limit = 10): TopTerm[] {
  const result = tfidf(docs);
  const row = result.vectors[docIndex];
  const counts = result.counts[docIndex];
  if (!row) return [];

  return result.vocabulary
    .map((term, i) => ({ term, weight: row[i], count: counts[i], idf: result.idf[i] }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term))
    .slice(0, limit);
}
