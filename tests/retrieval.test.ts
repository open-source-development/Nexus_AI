import { describe, expect, it } from "@jest/globals";
import { chunkDocument } from "@/lib/retrieval/chunk";
import { buildIndex, retrieve, searchBm25 } from "@/lib/retrieval/bm25";
import { auditCitations } from "@/lib/retrieval/citations";
import { groundedAnswer } from "@/lib/retrieval/grounded";

const paragraphs = Array.from(
  { length: 12 },
  (_, index) =>
    `Paragraph ${index + 1}. ${index % 2 === 0 ? "Retrieval uses BM25 to score evidence." : "The scaler is fitted on training rows only."} It also keeps offsets for citation.`,
).join("\n\n");

describe("chunking", () => {
  it("produces ordered chunks with source offsets", () => {
    const chunks = chunkDocument("doc", "Doc", paragraphs, { size: 300, overlap: 50 });
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].id).toBe("doc#c0");
    expect(chunks[0].start).toBe(0);
    expect(chunks.every((chunk) => chunk.text.length > 0)).toBe(true);
  });

  it("respects the maximum chunk count", () => {
    const chunks = chunkDocument("doc", "Doc", paragraphs, { size: 120, overlap: 20, maxChunks: 3 });
    expect(chunks).toHaveLength(3);
  });

  it("returns nothing for an empty document", () => {
    expect(chunkDocument("doc", "Doc", "   ")).toEqual([]);
  });
});

describe("BM25 retrieval", () => {
  const docs = [
    { id: "a", title: "Retrieval", text: "BM25 ranks passages using term frequency saturation and document length normalisation." },
    { id: "b", title: "Scaling", text: "The feature scaler is fitted on the training split to prevent leakage into the test split." },
    { id: "c", title: "Budget", text: "Server routes apply a request budget and per-client rate limits before doing any work." },
  ];

  const chunks = docs.flatMap((doc) => chunkDocument(doc.id, doc.title, doc.text, { size: 400, overlap: 0 }));
  const index = buildIndex(chunks);

  it("ranks the matching document first", () => {
    const results = searchBm25(index, "leakage training scaler", 2);
    expect(results[0].chunk.docId).toBe("b");
  });

  it("returns nothing for an unrelated query", () => {
    expect(searchBm25(index, "quantum chromodynamics", 3)).toEqual([]);
  });

  it("exposes matched terms for the UI", () => {
    const results = retrieve(index, "request budget limits", 2, "hybrid");
    expect(results[0].chunk.docId).toBe("c");
    expect(results[0].matchedTerms.length).toBeGreaterThan(0);
  });

  it("keeps hybrid scores in a comparable range", () => {
    const results = retrieve(index, "retrieval bm25", 3, "hybrid");
    expect(results[0].score).toBeGreaterThan(0);
    expect(results[0].score).toBeLessThanOrEqual(1);
  });
});

describe("citation audit", () => {
  it("keeps valid ids and strips invented ones", () => {
    const audit = auditCitations("Claim one [S1]. Claim two [S9]. Claim three [S2].", ["S1", "S2"]);
    expect(audit.valid).toEqual(["S1", "S2"]);
    expect(audit.invalid).toEqual(["S9"]);
    expect(audit.ok).toBe(false);
    expect(audit.cleanedText).toContain("[S1]");
    expect(audit.cleanedText).not.toContain("S9");
  });

  it("passes when all citations resolve", () => {
    const audit = auditCitations("Only evidence [S1].", ["S1"]);
    expect(audit.ok).toBe(true);
    expect(audit.cleanedText).toBe("Only evidence [S1].");
  });

  it("ignores text without citations", () => {
    const audit = auditCitations("No citations here.", ["S1"]);
    expect(audit.cited).toEqual([]);
    expect(audit.ok).toBe(true);
  });
});

describe("grounded extractive answer", () => {
  const passages = [
    { id: "S1", text: "BM25 ranks passages using term frequency saturation and document length normalisation." },
    { id: "S2", text: "The feature scaler is fitted on the training split to prevent leakage into the test split." },
  ];

  it("extracts a sentence and cites its passage", () => {
    const result = groundedAnswer("How does BM25 rank passages?", passages);
    expect(result.abstained).toBe(false);
    expect(result.text).toContain("[S1]");
    expect(result.text).toContain("BM25");
  });

  it("produces citations that pass the citation audit", () => {
    const result = groundedAnswer("How is leakage prevented?", passages);
    const audit = auditCitations(result.text, passages.map((passage) => passage.id));
    expect(audit.ok).toBe(true);
    expect(audit.invalid).toEqual([]);
  });

  it("abstains when no passage shares vocabulary with the question", () => {
    const result = groundedAnswer("What is the boiling point of mercury?", passages);
    expect(result.abstained).toBe(true);
    expect(result.text).not.toContain("[S1]");
  });
});
