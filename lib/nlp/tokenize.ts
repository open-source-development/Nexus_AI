/**
 * Deterministic, Unicode-aware text utilities.
 *
 * Everything here is pure and framework-free so the same code powers the
 * browser playground, the API routes and the Vitest suite.
 */

export const STOPWORDS: ReadonlySet<string> = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and",
  "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being",
  "below", "between", "both", "but", "by", "can", "can't", "cannot", "could",
  "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down",
  "during", "each", "few", "for", "from", "further", "had", "hadn't", "has",
  "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her",
  "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's",
  "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it",
  "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my",
  "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other",
  "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shan't",
  "she", "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such",
  "than", "that", "that's", "the", "their", "theirs", "them", "themselves",
  "then", "there", "there's", "these", "they", "they'd", "they'll", "they're",
  "they've", "this", "those", "through", "to", "too", "under", "until", "up",
  "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were",
  "weren't", "what", "what's", "when", "when's", "where", "where's", "which",
  "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would",
  "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours",
  "yourself", "yourselves",
]);

export type TokenizeOptions = {
  /** Lowercase tokens (default true). */
  lowercase?: boolean;
  /** Remove English stop words (default false). */
  removeStopwords?: boolean;
  /** Keep numeric tokens (default true). */
  keepNumbers?: boolean;
  /** Drop tokens shorter than this many characters (default 1). */
  minLength?: number;
  /** Strip diacritics, e.g. "café" → "cafe" (default false). */
  foldDiacritics?: boolean;
};

const DEFAULT_OPTIONS: Required<TokenizeOptions> = {
  lowercase: true,
  removeStopwords: false,
  keepNumbers: true,
  minLength: 1,
  foldDiacritics: false,
};

/** Trim, collapse whitespace and normalise Unicode form (NFKC). */
export function normalizeText(input: string): string {
  return input.normalize("NFKC").replace(/\s+/g, " ").trim();
}

export function foldDiacritics(input: string): string {
  return input.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

const TOKEN_PATTERN = /\p{L}[\p{L}\p{M}'’]*|\p{N}+/gu;

export function tokenize(text: string, options: TokenizeOptions = {}): string[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let source = text.normalize("NFKC");
  if (opts.lowercase) source = source.toLowerCase();
  if (opts.foldDiacritics) source = foldDiacritics(source);

  const raw = source.match(TOKEN_PATTERN) ?? [];

  return raw.filter((token) => {
    if (!opts.keepNumbers && /^\p{N}+$/u.test(token)) return false;
    if (opts.removeStopwords && STOPWORDS.has(token)) return false;
    return token.length >= opts.minLength;
  });
}

export function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?…])\s+|\n{2,}/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function wordFrequencies(tokens: readonly string[]): Array<{ token: string; count: number }> {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return [...counts.entries()]
    .map(([token, count]) => ({ token, count }))
    .sort((a, b) => b.count - a.count || a.token.localeCompare(b.token));
}

export function ngrams(tokens: readonly string[], n: number): string[] {
  if (n < 1 || tokens.length < n) return [];
  const out: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    out.push(tokens.slice(i, i + n).join(" "));
  }
  return out;
}

export function ngramFrequencies(
  tokens: readonly string[],
  n: number,
): Array<{ token: string; count: number }> {
  return wordFrequencies(ngrams(tokens, n)).sort(
    (a, b) => b.count - a.count || a.token.localeCompare(b.token),
  );
}

export type TextStats = {
  characters: number;
  charactersNoSpaces: number;
  vocabulary: number;
  tokens: number;
  sentences: number;
  avgWordLength: number;
  lexicalDiversity: number;
};

export function textStats(raw: string, tokens: readonly string[]): TextStats {
  const uniq = new Set(tokens);
  const totalChars = tokens.reduce((sum, t) => sum + [...t].length, 0);
  return {
    characters: [...raw].length,
    charactersNoSpaces: [...raw.replace(/\s/g, "")].length,
    vocabulary: uniq.size,
    tokens: tokens.length,
    sentences: sentences(raw).length,
    avgWordLength: tokens.length ? totalChars / tokens.length : 0,
    lexicalDiversity: tokens.length ? uniq.size / tokens.length : 0,
  };
}

/** Longest tokens first, used to build a readable "long words" list. */
export function longestTokens(tokens: readonly string[], limit = 8): string[] {
  const uniq = [...new Set(tokens)];
  return uniq.sort((a, b) => b.length - a.length || a.localeCompare(b)).slice(0, limit);
}
