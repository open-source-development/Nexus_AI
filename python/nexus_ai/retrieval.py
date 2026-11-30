"""Local retrieval helpers mirroring the BM25 + TF-IDF baseline.

Mirrors ``lib/retrieval/chunk.ts`` and ``lib/retrieval/bm25.ts``. Only the standard
library is used, so the module can be imported and tested without the scientific stack.
"""

from __future__ import annotations

import math
from collections import Counter
from collections.abc import Sequence
from typing import Any

from .nlp import tokenize

K1 = 1.5
B = 0.75


def build_chunks(text: str, size: int = 520, overlap: int = 80, max_chunks: int = 40) -> list[dict]:
    """Split text into overlapping chunks that retain their character offsets.

    Mirrors ``chunkDocument`` in ``lib/retrieval/chunk.ts``.
    """
    cleaned = " ".join(text.split())
    chunks: list[dict] = []
    position = 0
    while position < len(cleaned) and len(chunks) < max_chunks:
        end = min(len(cleaned), position + size)
        chunk = cleaned[position:end].strip()
        if chunk:
            chunks.append(
                {
                    "id": f"doc#c{len(chunks)}",
                    "index": len(chunks),
                    "text": chunk,
                    "start": position,
                    "end": end,
                }
            )
        if end >= len(cleaned):
            break
        position = max(position + 1, end - overlap)
    return chunks


def _tokenise_for_index(text: str) -> list[str]:
    return tokenize(text, lowercase=True, remove_stopwords=True, min_length=2)


def build_index(chunks: Sequence[dict]) -> dict[str, Any]:
    """Build a lexical retrieval index.

    Mirrors ``buildIndex`` in ``lib/retrieval/bm25.ts``.
    """
    tokenised = [_tokenise_for_index(chunk["text"]) for chunk in chunks]

    document_frequency: Counter[str] = Counter()
    for tokens in tokenised:
        document_frequency.update(set(tokens))

    average_length = sum(len(tokens) for tokens in tokenised) / max(1, len(tokenised))

    # TF-IDF vectors, computed with the same smoothed IDF as the TypeScript build.
    document_count = len(chunks)
    vocabulary: dict[str, int] = {}
    for tokens in tokenised:
        for token in tokens:
            if token not in vocabulary:
                vocabulary[token] = len(vocabulary)

    idf: list[float] = []
    for token in vocabulary:
        df = document_frequency.get(token, 0)
        idf.append(math.log((document_count + 1) / (df + 1)) + 1)

    vectors: list[list[float]] = []
    for tokens in tokenised:
        counts = Counter(tokens)
        vector = [0.0] * len(vocabulary)
        for token, count in counts.items():
            position = vocabulary.get(token)
            if position is None:
                continue
            vector[position] = (count / max(1, len(tokens))) * idf[position]
        vectors.append(vector)

    return {
        "chunks": list(chunks),
        "tokenised": tokenised,
        "document_frequency": document_frequency,
        "average_length": average_length,
        "vocabulary": vocabulary,
        "idf": idf,
        "vectors": vectors,
    }


def _bm25_idf(df: int, document_count: int) -> float:
    return math.log(1 + (document_count - df + 0.5) / (df + 0.5))


def search_bm25(index: dict[str, Any], query: str, top_k: int = 4) -> list[dict]:
    """Rank chunks with BM25. Mirrors ``searchBm25`` in ``lib/retrieval/bm25.ts``."""
    query_tokens = _tokenise_for_index(query)
    chunks = index["chunks"]
    if not chunks or not query_tokens:
        return []

    document_count = len(chunks)
    average_length = index["average_length"] or 1
    query_terms = sorted(set(query_tokens))

    results: list[dict] = []
    for position, tokens in enumerate(index["tokenised"]):
        length = len(tokens) or 1
        counts = Counter(tokens)

        score = 0.0
        matched: list[str] = []
        for term in query_terms:
            tf = counts.get(term, 0)
            if tf == 0:
                continue
            df = index["document_frequency"].get(term, 0)
            idf = _bm25_idf(df, document_count)
            denominator = tf + K1 * (1 - B + (B * length) / average_length)
            score += idf * ((tf * (K1 + 1)) / denominator)
            matched.append(term)

        if score > 0:
            results.append(
                {
                    "chunk": chunks[position],
                    "score": score,
                    "bm25": score,
                    "cosine": 0.0,
                    "matched_terms": matched,
                }
            )

    results.sort(key=lambda entry: -entry["score"])
    return results[:top_k]


def _cosine(left: Sequence[float], right: Sequence[float]) -> float:
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = math.sqrt(sum(a * a for a in left))
    right_norm = math.sqrt(sum(b * b for b in right))
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return dot / (left_norm * right_norm)


def search_tfidf(index: dict[str, Any], query: str, top_k: int = 4) -> list[dict]:
    """Rank chunks with TF-IDF cosine. Mirrors ``searchTfidf`` in ``lib/retrieval/bm25.ts``."""
    query_tokens = _tokenise_for_index(query)
    if not query_tokens:
        return []

    vocabulary = index["vocabulary"]
    idf = index["idf"]
    counts = Counter(query_tokens)

    query_vector = [0.0] * len(vocabulary)
    matched: list[str] = []
    for term, count in counts.items():
        position = vocabulary.get(term)
        if position is None:
            continue
        query_vector[position] = count * idf[position]
        matched.append(term)

    results: list[dict] = []
    for position, chunk in enumerate(index["chunks"]):
        cosine = _cosine(query_vector, index["vectors"][position])
        if cosine > 0:
            results.append(
                {
                    "chunk": chunk,
                    "score": cosine,
                    "bm25": 0.0,
                    "cosine": cosine,
                    "matched_terms": matched,
                }
            )

    results.sort(key=lambda entry: -entry["score"])
    return results[:top_k]


def search_hybrid(
    index: dict[str, Any],
    query: str,
    top_k: int = 4,
    bm25_weight: float = 0.7,
) -> list[dict]:
    """Hybrid lexical score. Mirrors ``searchHybrid`` in ``lib/retrieval/bm25.ts``."""
    bm25 = search_bm25(index, query, max(top_k * 4, 12))
    tfidf_results = search_tfidf(index, query, max(top_k * 4, 12))

    cosine_by_id = {entry["chunk"]["id"]: entry["cosine"] for entry in tfidf_results}
    max_bm25 = max((entry["bm25"] for entry in bm25), default=0.0) or 1e-9
    max_cosine = max((entry["cosine"] for entry in tfidf_results), default=0.0) or 1e-9

    merged: dict[str, dict] = {}
    for entry in bm25:
        merged[entry["chunk"]["id"]] = {
            **entry,
            "bm25": entry["bm25"] / max_bm25,
            "cosine": cosine_by_id.get(entry["chunk"]["id"], 0.0) / max_cosine,
        }

    for entry in tfidf_results:
        chunk_id = entry["chunk"]["id"]
        if chunk_id in merged:
            continue
        merged[chunk_id] = {
            **entry,
            "bm25": 0.0,
            "cosine": entry["cosine"] / max_cosine,
        }

    results = [
        {**entry, "score": bm25_weight * entry["bm25"] + (1 - bm25_weight) * entry["cosine"]}
        for entry in merged.values()
    ]
    results.sort(key=lambda entry: -entry["score"])
    return results[:top_k]


def retrieve(
    index: dict[str, Any],
    query: str,
    top_k: int = 4,
    mode: str = "hybrid",
) -> list[dict]:
    """Retrieve chunks with the requested scorer."""
    if mode == "bm25":
        return search_bm25(index, query, top_k)
    if mode == "tfidf":
        return search_tfidf(index, query, top_k)
    return search_hybrid(index, query, top_k)
