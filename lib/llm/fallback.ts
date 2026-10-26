import { sentences, tokenize, wordFrequencies, STOPWORDS } from "@/lib/nlp/tokenize";
import type { RequestBody } from "./tasks";

/**
 * Deterministic fallbacks.
 *
 * These are NOT model output and must never be presented as such. They exist so
 * the site remains useful when no key is configured, the quota is exhausted or
 * the provider times out. Every result carries provider: "deterministic".
 */

type Fallback = { text: string; note: string };

const CONCEPTS: Array<{ match: RegExp; text: string }> = [
  {
    match: /tf[\s-]?idf/i,
    text:
      "TF-IDF scores a term by two signals multiplied together: how often it appears in this document (term frequency) and how rare it is across the corpus (inverse document frequency). A word that appears everywhere, such as “the”, gets a low IDF weight; a rare, topical word gets a high one. The usual formula is idf(t) = ln((1 + N) / (1 + df(t))) + 1, followed by L2 normalisation so that document length does not dominate. Limitation: it is a bag-of-words model, so word order, negation and synonyms are invisible to it.",
  },
  {
    match: /rag|retrieval[\s-]augmented/i,
    text:
      "Retrieval-augmented generation splits an answer into two steps. First, a retriever finds passages that are likely relevant to the question — often with a lexical baseline such as BM25 or TF-IDF. Second, a language model writes an answer using only those passages as evidence. The benefit is attribution: each sentence can be traced to a source chunk, and the model can abstain when the evidence is insufficient. Limitation: retrieval quality caps answer quality, and a lexical retriever cannot match synonyms it has never seen.",
  },
  {
    match: /attention|transformer/i,
    text:
      "Attention lets each token build a weighted summary of other tokens. Queries, keys and values are linear projections of the input; the score between a query and a key is their dot product divided by the square root of the head width, then normalised with a softmax over the allowed positions. A causal mask sets future positions to negative infinity before the softmax, which is what makes decoder-style generation possible. Limitation: attention weights are not a complete explanation of model behaviour — a high weight does not prove causal importance.",
  },
  {
    match: /overfit|general(is|iz)ation/i,
    text:
      "Overfitting means a model has memorised idiosyncrasies of the training rows instead of learning a pattern that transfers. The symptom is a large gap between training and held-out scores. The usual defences are a genuine three-way split (train / validation / test), regularisation, simpler models, early stopping and cross-validation. Limitation: a single hold-out split is itself a noisy estimate, so one impressive test score is weak evidence.",
  },
  {
    match: /precision|recall|f1/i,
    text:
      "Precision answers “of the items we flagged, how many were correct?” Recall answers “of the items that mattered, how many did we find?” F1 is their harmonic mean, which punishes a model that is strong on only one of the two. The right trade-off is a product decision: a spam filter and a cancer screening test should not share a threshold. Limitation: all three are computed against labels, so label noise silently corrupts them.",
  },
  {
    match: /embedding|vector/i,
    text:
      "An embedding maps an item — a word, a sentence or a document — to a dense vector so that geometric distance approximates semantic similarity. Cosine similarity is the usual comparison because it ignores magnitude. Embeddings are learned from data, so they inherit the biases and blind spots of that data. Limitation: similar-looking vectors are not proof of correctness, and dense retrieval still needs a lexical baseline for exact terms and rare names.",
  },
  {
    match: /gradient descent|backprop/i,
    text:
      "Gradient descent updates parameters in the direction that reduces a loss: w ← w − η · ∂L/∂w. Backpropagation is the efficient way to compute those partial derivatives layer by layer, reusing the chain rule from the output back to the input. The learning rate η controls step size; too large and the loss diverges, too small and training stalls. Limitation: convergence on the training loss says nothing about generalisation.",
  },
  {
    match: /cross[\s-]validation|k[\s-]fold/i,
    text:
      "k-fold cross-validation splits the training pool into k parts, trains on k−1 and validates on the remaining one, rotating until every part has been held out once. Reporting the mean and standard deviation of the k scores shows how sensitive the result is to the split. Limitation: folds are not independent samples, so the interval is informative rather than a strict confidence interval, and any preprocessing must be fitted inside each fold to avoid leakage.",
  },
];

export function fallbackExplanation(concept: string, length: "short" | "medium"): Fallback {
  const known = CONCEPTS.find((entry) => entry.match.test(concept));
  if (known) {
    const text = length === "short" ? known.text : `${known.text}\n\nHow this project uses it: the same idea drives one of the interactive modules in NEXUS AI, where the intermediate values are displayed instead of hidden.`;
    return {
      text,
      note: "Deterministic explanation from the built-in concept library (no model was called).",
    };
  }

  return {
    text:
      `“${concept}” is not in the offline concept library. A deterministic fallback cannot invent a reliable explanation, so it will not pretend to. ` +
      "Configure GEMINI_API_KEY on the server to enable generation, or ask about one of the documented concepts: TF-IDF, RAG, attention, overfitting, precision/recall, embeddings, gradient descent or cross-validation.",
    note: "No matching offline entry; the fallback refused to guess.",
  };
}

function contentWords(text: string): string[] {
  return tokenize(text, { removeStopwords: true, minLength: 3 }).filter((token) => !STOPWORDS.has(token));
}

export function fallbackSummary(text: string, maxSentences: number): Fallback {
  const parts = sentences(text);
  if (parts.length === 0) {
    return { text: "", note: "No sentences detected; nothing to summarise." };
  }

  const allTokens = contentWords(text);
  const frequency = new Map(wordFrequencies(allTokens).map((entry) => [entry.token, entry.count]));

  const scored = parts.map((sentence, index) => {
    const words = contentWords(sentence);
    const score = words.reduce((sum, word) => sum + (frequency.get(word) ?? 0), 0) / Math.max(1, Math.sqrt(words.length));
    return { sentence, index, score };
  });

  const chosen = scored
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.index - b.index)
    .map((entry) => entry.sentence);

  return {
    text: chosen.join(" "),
    note: "Extractive fallback: sentences were ranked by content-word frequency, not paraphrased by a model.",
  };
}

export function fallbackExtraction(text: string, fields: string[]): Fallback {
  const extracted: Record<string, string | null> = {};
  const lower = text.toLowerCase();

  for (const field of fields) {
    const label = field.toLowerCase().replace(/[_-]+/g, " ");
    const direct = new RegExp(`${label}\\s*[:=-]\\s*([^\\n.;]{1,80})`, "i").exec(text);
    if (direct) {
      extracted[field] = direct[1].trim();
      continue;
    }
    // Fall back to a numeric value if the field name contains a unit hint.
    const numeric = /(amount|total|price|cost|score|count|qty|quantity|rate|percent|%)/i.test(field)
      ? /(-?\d+(?:[.,]\d+)?\s*(?:%|usd|inr|eur)?)/i.exec(text)
      : null;
    extracted[field] = numeric ? numeric[1].trim() : lower.includes(label) ? "present but unlabelled" : null;
  }

  return {
    text: JSON.stringify(extracted, null, 2),
    note: "Pattern-based extraction only. It does not understand the document; configure the provider for semantic extraction.",
  };
}

export function fallbackGroundedAnswer(
  question: string,
  passages: Array<{ id: string; text: string }>,
): Fallback {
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
      return { id: passage.id, sentence: best?.sentence ?? "", overlap: best?.overlap ?? 0 };
    })
    .filter((entry) => entry.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, 3);

  if (scored.length === 0) {
    return {
      text: "The retrieved passages do not contain enough evidence to answer this question. The retrieval step is the weak link here — try rephrasing with vocabulary that appears in the documents.",
      note: "Extractive fallback abstained: no passage shared content words with the question.",
    };
  }

  const answer = scored.map((entry) => `${entry.sentence} [${entry.id}]`).join(" ");
  return {
    text: answer,
    note: "Extractive fallback: the most relevant sentence from each passage, with source ids. Not generated prose.",
  };
}
