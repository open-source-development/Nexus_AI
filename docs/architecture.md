# Architecture

This document describes the implemented architecture of NEXUS AI version 3.0, the
constraints that shaped it, and where each concern lives. Where a claim is conditional or
historical, it says so explicitly.

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Presentation | `app/`, `components/`, `features/` | Pages, forms, state, visualisations, accessibility. |
| API | `app/api/**/route.ts`, `lib/api/`, `lib/limits/` | Validation, budgets, orchestration, structured errors. |
| Deterministic engine | `lib/nlp/`, `lib/data/`, `lib/ml/`, `lib/nn/`, `lib/attention/`, `lib/retrieval/` | Pure TypeScript computation, isomorphic (browser and node). |
| Extractive answering | `lib/retrieval/grounded.ts`, `app/api/rag/answer/` | Sentence selection over retrieved chunks, citation validation. |
| Storage / artifacts | `public/sample-data/`, `python/artifacts/`, exported files | Sample datasets and local experiment artifacts. No database in v1. |
| Quality | `tests/`, `scripts/`, CI scripts in `package.json` | Unit tests, typecheck, deterministic sample generation. |

## Design rules that follow from the plan

1. **Deterministic first.** Anything that can be computed locally is computed locally and
   purely. There is no RNG without a seed.
2. **No server cost for demos.** Tokenisation, statistics and modelling run in the browser so
   the public tier never pays for CPU. The server only handles bounded, validated requests.
3. **Bounded by default.** Bodies have caps, inputs have caps, passage counts have caps and
   per-client budgets are enforced.
4. **Honest, not silent.** An extractive answer says so; an abstention says so. A citation
   proves a passage exists, not that the claim is correct.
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

Server (bounded, validated, rate limited)
  ├─ POST /api/nlp/tokenize → tokenise + statistics
  ├─ POST /api/data/profile → CSV schema inference + descriptive statistics
  ├─ POST /api/rag/search  → chunk + score retrieved passages
  └─ POST /api/rag/answer  → extract sentences → audit citations → answer
```

## Theme system

Every colour resolves through a semantic role token declared in `app/globals.css`
(`--c-*`). `tailwind.config.ts` maps the Tailwind palette onto those roles, so the same
utility class reads correctly in both themes without a single `!important` override.
Light and dark differ only in the values assigned to each role, which keeps the two themes
in sync when new components are added.

Chart libraries write colours into SVG presentation attributes, which cannot use the
`rgb(var(--c-x) / <alpha-value>)` form Tailwind emits. Those use a parallel set of
`--c-chart-*` tokens that hold literal colour values and still flip with the theme.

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
- The extractive answer step is lexical: it cannot match synonyms it has never seen, so it can
  abstain on a question the evidence would otherwise answer. That is stated in the UI.
