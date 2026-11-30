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
npm run typecheck  # tsc --noEmit
npm test           # Jest suite
npm run build      # production build
```

> The dev and build scripts pass `--webpack`. Turbopack needs native bindings that some locked-down
> Windows machines block (`ERR_DLOPEN_FAILED`), so Webpack is used for a build that works
> everywhere. Nothing in the app depends on the bundler.

## Documentation

| Document | Purpose |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | Layers, data flow, determinism guarantees, trade-offs. |
| [docs/security.md](docs/security.md) | Trust boundaries, controls, known limits. |
| [docs/evaluation.md](docs/evaluation.md) | Retrieval/answer/model metrics and what is not measured. |
| [docs/testing.md](docs/testing.md) | Test commands, coverage map and deliberate gaps. |
| [docs/decisions/](docs/decisions) | Architecture decision records (no database, lexical retrieval, Jest, no provider layer). |
| [SRS-TDD.md](SRS-TDD.md) | Extracted specification the implementation follows. |

## What is implemented

| Module | Path | Status |
| --- | --- | --- |
| Dashboard + scope | `app/page.tsx`, `app/architecture/` | live |
| NLP Playground | `app/nlp/`, `features/nlp/` | live |
| Data Explorer | `app/data-explorer/`, `features/data-explorer/` | live |
| ML Model Studio | `app/ml-studio/`, `features/ml-studio/` | live |
| Deep Learning Lab | `app/deep-learning/`, `features/deep-learning/` | live |
| Transformer Lab | `app/transformer-lab/`, `features/transformer-lab/` | live |
| Keras Lab | `app/keras-lab/`, `features/labs/KerasLab.tsx` | live |
| TensorFlow Lab | `app/tensorflow-lab/`, `features/labs/TensorFlowLab.tsx` | live |
| Agentic AI | `app/agentic-ai/`, `features/labs/AgentLab.tsx` | live |
| AI Agents | `app/ai-agents/`, `features/labs/AgentLab.tsx` | live |
| LangChain Lab | `app/langchain-lab/`, `features/labs/LangChainLab.tsx` | live |
| LangGraph Lab | `app/langgraph-lab/`, `features/labs/LangGraphLab.tsx` | live |
| RAG Studio | `app/rag-studio/`, `features/rag-studio/`, `app/api/rag/` | experimental |

## No API key required

There is no third-party model provider in the request path, so there is no API key to
configure, store, leak or rotate. `.env.example` contains only two optional settings: the
absolute origin used for `sitemap.xml` and an optional allowed browser origin.

The heavy computation — tokenisation, TF-IDF, CSV profiling, regression, neural networks,
attention and lexical retrieval — runs in the visitor's browser. The server routes are limited
to bounded, validated operations, and every answer cites the passage it was extracted from.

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
lib/            deterministic engines, limits, api helpers
public/sample-data/  synthetic datasets and demo documents
python/         local experiment package
docs/           architecture, security, evaluation, decisions
tests/          automated suites
scripts/        deterministic generation utilities
```

## Python experiments

```bash
cd python
python -m unittest discover -s tests
```

The scientific stack (`numpy`, `scikit-learn`) is optional and only needed for the local
experiment scripts:

```bash
pip install -r requirements.txt
```
