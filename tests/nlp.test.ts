import { describe, expect, it } from "@jest/globals";
import {
  ngrams,
  normalizeText,
  sentences,
  textStats,
  tokenize,
  wordFrequencies,
} from "@/lib/nlp/tokenize";
import { compareTexts, cosineSimilarity, tfidf } from "@/lib/nlp/tfidf";

describe("tokenize", () => {
  it("keeps unicode letters and strips punctuation", () => {
    expect(tokenize("Café, naïve — 東京!")).toEqual(["café", "naïve", "東京"]);
  });

  it("folds diacritics when asked", () => {
    expect(tokenize("Café", { foldDiacritics: true })).toEqual(["cafe"]);
  });

  it("removes stop words", () => {
    expect(tokenize("the quick brown fox", { removeStopwords: true })).toEqual(["quick", "brown", "fox"]);
  });

  it("drops numbers when requested", () => {
    expect(tokenize("version 3 is ready", { keepNumbers: false })).toEqual(["version", "is", "ready"]);
  });

  it("enforces a minimum token length", () => {
    expect(tokenize("a bb ccc", { minLength: 2 })).toEqual(["bb", "ccc"]);
  });

  it("normalises whitespace", () => {
    expect(normalizeText("  hello \n\n world  ")).toBe("hello world");
  });
});

describe("derived text structures", () => {
  it("counts frequencies in descending order", () => {
    expect(wordFrequencies(["b", "a", "b", "c", "b", "a"])).toEqual([
      { token: "b", count: 3 },
      { token: "a", count: 2 },
      { token: "c", count: 1 },
    ]);
  });

  it("builds n-grams without crossing the boundary", () => {
    expect(ngrams(["a", "b", "c", "d"], 2)).toEqual(["a b", "b c", "c d"]);
    expect(ngrams(["a"], 2)).toEqual([]);
  });

  it("splits sentences on terminal punctuation", () => {
    expect(sentences("One. Two! Three?")).toHaveLength(3);
  });

  it("computes lexical diversity", () => {
    const stats = textStats("one two two", ["one", "two", "two"]);
    expect(stats.vocabulary).toBe(2);
    expect(stats.tokens).toBe(3);
    expect(stats.lexicalDiversity).toBeCloseTo(2 / 3, 5);
  });
});

describe("tf-idf", () => {
  const docs = [
    "the cat sat on the mat",
    "the dog sat on the log",
    "retrieval augmented generation cites evidence",
  ];

  it("smooths inverse document frequency and never divides by zero", () => {
    const result = tfidf(docs);
    expect(result.vocabulary).toContain("cat");
    expect(result.idf.every((value) => value > 0)).toBe(true);
  });

  it("gives shared vocabulary a non-zero cosine", () => {
    const result = tfidf(["the cat sat", "the cat sat on the mat"]);
    const similarity = cosineSimilarity(result.vectors[0], result.vectors[1]);
    expect(similarity).toBeGreaterThan(0);
    expect(similarity).toBeLessThanOrEqual(1);
  });

  it("reports overlap between two texts", () => {
    const comparison = compareTexts("retrieval with evidence", "evidence from retrieval", {});
    expect(comparison.score).toBeGreaterThan(0.3);
    expect(comparison.sharedTerms.map((entry) => entry.term)).toContain("retrieval");
  });

  it("returns zero for disjoint vocabularies", () => {
    expect(compareTexts("alpha beta", "gamma delta").score).toBe(0);
  });
});
