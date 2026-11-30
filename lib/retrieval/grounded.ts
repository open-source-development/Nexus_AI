import { sentences, tokenize, wordFrequencies, STOPWORDS } from "@/lib/nlp/tokenize";

/**
 * Deterministic grounded answers.
 *
 * This is *extractive*, not generative: the answer is assembled from sentences
 * that already exist in the retrieved passages, and every sentence carries the
 * id of the passage it came from. Nothing is paraphrased or invented, so the
 * citation audit in `lib/retrieval/citations.ts` can verify every id against
 * the passages that were actually retrieved.
 *
 * The limitation is stated rather than hidden: a lexical retriever cannot
 * match synonyms it has never seen, so an answer can be missing even when the
 * evidence is present. That is a property of the method, not a bug to hide.
 */

export type GroundedAnswer = {
  text: string;
  note: string;
  /** True when no passage shared enough vocabulary with the question. */
  abstained: boolean;
};

function contentWords(text: string): string[] {
  return tokenize(text, { removeStopwords: true, minLength: 3 }).filter((token) => !STOPWORDS.has(token));
}

/**
 * Collapses the whitespace inside an extracted sentence.
 *
 * Source documents are hard-wrapped, so a copied sentence would otherwise keep
 * its line breaks and read as a fragment. The wording is untouched; only the
 * whitespace is normalised.
 */
function tidy(sentence: string): string {
  return sentence.replace(/\s+/g, " ").trim();
}

export function groundedAnswer(
  question: string,
  passages: Array<{ id: string; text: string }>,
): GroundedAnswer {
  const questionWords = new Set(contentWords(question));

  const scored = passages
    .map((passage) => {
      const parts = sentences(passage.text);
      const best = parts
        .map((sentence) => {
          const overlap = contentWords(sentence).filter((word) => questionWords.has(word)).length;
          return { sentence, overlap };
        })
        .sort((a, b) => b.overlap - a.overlap)[0];
      return { id: passage.id, sentence: tidy(best?.sentence ?? ""), overlap: best?.overlap ?? 0 };
    })
    .filter((entry) => entry.overlap > 0 && entry.sentence.length > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      text:
        "The retrieved passages do not contain enough evidence to answer this question. The retrieval step is the weak link here — try rephrasing with vocabulary that appears in the documents.",
      note: "The answer step abstained: no passage shared content words with the question.",
      abstained: true,
    };
  }

  return {
    text: scored.map((entry) => `${entry.sentence} [${entry.id}]`).join(" "),
    note: "Extractive answer: the most relevant sentence from each passage, with source ids. Sentences are copied, not written.",
    abstained: false,
  };
}
