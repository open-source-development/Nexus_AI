# Architecture

This document describes the implemented architecture of NEXUS AI version 3.0, the
constraints that shaped it, and where each concern lives. Where a claim is conditional or
historical, it says so explicitly.

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Presentation | `app/`, `components/`, `features/` | Pages, forms, state, visualisations, accessibility. |
| API | `app/api/**/route.ts`, `lib/api/`, `lib/limits/`, `lib/llm/` | Validation, budgets, orchestration, provider routing. |
| Deterministic engine | `lib/nlp/`, `lib/data/`, `lib/ml/`, `lib/nn/`, `lib/attention/`, `lib/retrieval/` | Pure TypeScript computation, isomorphic (browser and node). |
| Generative layer | `lib/llm/`, `app/api/gemini/`, `app/api/rag/answer/` | Optional provider, task registry, fallbacks, citation validation. |
| Storage / artifacts | `public/sample-data/`, `python/artifacts/`, exported files | Sample datasets and local experiment artifacts. No database in v1. |
| Quality | `tests/`, `scripts/`, CI scripts in `package.json` | Unit tests, typecheck, deterministic sample generation. |

## Design rules that follow from the plan

1. **Deterministic first.** Anything that can be computed locally is computed locally and
   purely. There is no RNG without a seed.
2. **No server cost for demos.** Tokenisation, statistics and modelling run in the browser so
   the public tier never pays for CPU. The server is only used for the optional provider.
3. **Bounded by default.** Bodies have caps, inputs have caps, outputs have caps, timeouts are
   enforced, retries are limited.
4. **Graceful, not silent.** Fallbacks are always labelled as fallbacks.
5. **Fail loudly.** Validation errors return a structured envelope; no stack traces cross the
   API boundary.

## Data flow (current release)

```
Browser
  ├─ Text ─────────────────────────────► deterministic analysis (lib/nlp, lib/nlp/tfidf)
  ├─ CSV ───────────────────────────────► deterministic profiling (lib/data)
  ├─ Features ────────────────────────► seeded split → train → metrics (lib/ml)
  ├─ Points ───────────────────────────► from-scratch MLP / attention (lib/nn, lib/attention)
  └─ Documents ────────────────────────► chunk → BM25/TF-IDF → retrieve (lib/retrieval)

Server (only when a key is configured)
  └─ POST /api/gemini → allowlisted task → provider → validated response
  └─ POST /api/rag/answer → grounded task → citations audited → answer
```

## Determinism guarantees

- Splits: `mulberry32` seeded `shuffle`; stratified split for classification; hold-out ratio
  configurable.
- Feature scaling: fitted on training rows only; applied to test rows only.
- Cross-validation: performed on the training pool so the hold-out test set stays untouched.
- Transformer: tokenisation, embeddings, positional encodings and Q/K/V matrices derive from a
  recorded seed and are never trained weights.

## Known trade-offs

- The educational neural network and transformer demos use seeded random projections; they are
  mechanism demonstrations, not trained models. The UI labels them accordingly.
- The public experiments use synthetic sample data. Production findings must be reproduced with
  real data before publication.
- The rate limiter is per-instance. A shared store would be required once the service scales out.
