/**
 * Transformer internals, implemented from scratch for inspection.
 *
 * What is real here: tokenisation, deterministic embeddings, sinusoidal
 * positional encoding, learned-style projections (seeded matrices),
 * scaled dot-product attention, causal masking, multi-head concatenation.
 *
 * What is not real: there is no training. The projections are fixed random
 * matrices, so the attention pattern shows *mechanism*, not learned language
 * behaviour. The UI says so explicitly.
 */
import { mulberry32 } from "@/lib/utils/rng";

export type AttentionOptions = {
  dim: number;
  heads: number;
  seed: number;
  causal: boolean;
  maxTokens?: number;
};

export type AttentionResult = {
  tokens: string[];
  dim: number;
  heads: number;
  headDim: number;
  embeddings: number[][];
  positional: number[][];
  inputs: number[][];
  queries: number[][];
  keys: number[][];
  values: number[][];
  weights: number[][][];
  headOutputs: number[][][];
  output: number[][];
  truncated: boolean;
};

const TOKEN_PATTERN = /[\p{L}\p{N}][\p{L}\p{N}'’-]*|[^\s\p{L}\p{N}]/gu;

export function tokenizeForTransformer(text: string, maxTokens = 14): { tokens: string[]; truncated: boolean } {
  const all = (text.match(TOKEN_PATTERN) ?? []).map((token) => token.toLowerCase());
  const tokens = all.slice(0, maxTokens);
  return { tokens, truncated: all.length > maxTokens };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function gaussianFrom(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function tokenEmbedding(token: string, dim: number, seed: number): number[] {
  const rng = mulberry32(hashString(`${token}:${seed}`));
  return Array.from({ length: dim }, () => gaussianFrom(rng) * 0.6);
}

export function positionalEncoding(length: number, dim: number): number[][] {
  return Array.from({ length }, (_, position) =>
    Array.from({ length: dim }, (_, i) => {
      const pair = Math.floor(i / 2);
      const angle = position / 10000 ** ((2 * pair) / dim);
      return i % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
    }),
  );
}

function randomMatrix(rows: number, cols: number, seed: number): number[][] {
  const rng = mulberry32(seed);
  const scale = Math.sqrt(1 / cols);
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => gaussianFrom(rng) * scale),
  );
}

function project(input: number[][], matrix: number[][]): number[][] {
  // output[i][d] = sum_c input[i][c] * matrix[d][c]
  return input.map((row) => matrix.map((weightRow) => row.reduce((sum, value, c) => sum + value * weightRow[c], 0)));
}

export function softmax(values: readonly number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((value) => Math.exp(value - max));
  const total = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((value) => value / total);
}

function dot(a: readonly number[], b: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

export function runAttention(text: string, options: AttentionOptions): AttentionResult {
  const { tokens, truncated } = tokenizeForTransformer(text, options.maxTokens ?? 14);
  const dim = options.dim;
  const heads = options.heads;
  const headDim = Math.floor(dim / heads);

  const positional = positionalEncoding(tokens.length, dim);
  const embeddings = tokens.map((token) => tokenEmbedding(token, dim, options.seed));
  const inputs = embeddings.map((row, i) => row.map((value, d) => value + positional[i][d]));

  const Wq = randomMatrix(dim, dim, options.seed + 101);
  const Wk = randomMatrix(dim, dim, options.seed + 202);
  const Wv = randomMatrix(dim, dim, options.seed + 303);
  const Wo = randomMatrix(dim, dim, options.seed + 404);

  const queries = project(inputs, Wq);
  const keys = project(inputs, Wk);
  const values = project(inputs, Wv);

  const weights: number[][][] = [];
  const headOutputs: number[][][] = [];
  const scale = Math.sqrt(headDim) || 1;

  for (let head = 0; head < heads; head++) {
    const start = head * headDim;
    const q = queries.map((row) => row.slice(start, start + headDim));
    const k = keys.map((row) => row.slice(start, start + headDim));
    const v = values.map((row) => row.slice(start, start + headDim));

    const headWeights: number[][] = [];
    for (let i = 0; i < tokens.length; i++) {
      const scores: number[] = [];
      for (let j = 0; j < tokens.length; j++) {
        if (options.causal && j > i) scores.push(-Infinity);
        else scores.push(dot(q[i], k[j]) / scale);
      }
      headWeights.push(softmax(scores));
    }

    const headOutput = headWeights.map((row, i) => {
      const out = new Array<number>(headDim).fill(0);
      for (let j = 0; j < tokens.length; j++) {
        for (let d = 0; d < headDim; d++) out[d] += row[j] * v[j][d];
      }
      return out;
    });

    weights.push(headWeights);
    headOutputs.push(headOutput);
  }

  const concatenated = tokens.map((_, i) => headOutputs.flatMap((head) => head[i]));
  const output = project(concatenated, Wo);

  return {
    tokens,
    dim,
    heads,
    headDim,
    embeddings,
    positional,
    inputs,
    queries,
    keys,
    values,
    weights,
    headOutputs,
    output,
    truncated,
  };
}
