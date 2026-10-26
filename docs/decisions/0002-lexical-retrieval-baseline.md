# 0002 — Lexical retrieval baseline before dense embeddings

Date: 2026-10-26

Status: Accepted

Context: The RAG module must produce trustworthy answers with verifiable citations within a
free-tier deployment.

Options considered:

1. Dense embeddings + vector store from the start.
2. BM25 + TF-IDF hybrid retrieval, with dense retrieval deferred.
3. Pure keyword matching.

Decision: Option 2, with TF-IDF cosine as a secondary signal.

Rationale:

- Deterministic, reproducible, no embedding service cost, no extra infrastructure.
- Lexical baselines catch exact terms (IDs, versions, file names) that embeddings often miss.
- The hybrid score (min-max normalised BM25 + cosine) is measurable and simple to explain.
- Dense retrieval can be layered on later without changing the retrieval interface.

Consequences:

- Substring and synonym coverage is limited; the evaluation set must include term-lookup cases.
- Embedding providers remain optional for generation-time context enrichment only.
