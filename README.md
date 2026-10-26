# NEXUS AI — project

Version 3.0 — "Planning baseline → implementation".

NEXUS AI is a modular AI research laboratory. The repository turns a software requirements
specification document (initially provided as `N.docx`, now captured as plain text in
`extracted_text.txt` / `SRS-TDD.md`) into a runnable product that demonstrates the required
modules.

## Read the source

- `N.docx` — the original Word file the product is designed against.
- `SRS-TDD.md` / `extracted_text.txt` — extracted, plain-text versions of the same content.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm test
npm run build
```

## What is implemented

| Module | Path | Status |
| --- | --- | --- |
| Dashboard + scope | `app/page.tsx`, `app/architecture/` | live |
| NLP Playground | `app/nlp/`, `features/nlp/` | live |
| Data Explorer | `app/data-explorer/`, `features/data-explorer/` | live |
| ML Model Studio | `app/ml-studio/`, `features/ml-studio/` | live |
| Deep Learning Lab | `app/deep-learning/`, `features/deep-learning/` | live |
| Transformer Lab | `app/transformer-lab/`, `features/transformer-lab/` | live |
| Gemini Lab | `app/gemini-lab/`, `features/gemini-lab/`, `app/api/gemini/` | experimental |
| RAG Studio | `app/rag-studio/`, `features/rag-studio/`, `app/api/rag/` | experimental |

## Optional generative layer

Copy `.env.example` to `.env.local` and add a Gemini key from Google AI Studio:

```
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
NEXUS_ENABLE_GEMINI=true
NEXUS_ENABLE_RAG_GENERATION=true
```

Without a key every deterministic module still works; generation tasks return a labelled
fallback.

## Deployment

Public target: Vercel Hobby plan. Deterministic experiments run on the client CPU; Python
experiments run locally and export artifacts.

## Honest status

Datasets used by the public experiments are synthetic. Transformer and neural demos use seeded
random projections and are labelled as mechanism demos. No production traffic has been evaluated
and no capacity claims are made.

## Repository layout

```
app/            pages and route handlers
components/     shared layout + UI primitives
features/       one module per interactive feature
lib/            deterministic engines, llm, limits, api helpers
public/sample-data/  synthetic datasets and demo documents
python/         local experiment package
docs/           architecture, security, evaluation, decisions
tests/          automated suites
scripts/        deterministic generation utilities
```

## Python experiments

```bash
cd python
pip install -r requirements.txt
python -m unittest discover -s tests
```
