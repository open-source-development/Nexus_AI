# NEXUS AI architecture

NEXUS AI is a modular artificial-intelligence laboratory. It is organised as a set of
independent modules that share a small common core. The presentation layer is a Next.js
App Router application written in TypeScript. Deterministic computation — tokenisation,
TF-IDF, CSV profiling, regression, neural networks and attention — runs in the browser so
that visitors can inspect intermediate values without server capacity being involved.

Server routes are limited to bounded operations that genuinely need one: schema validation,
CSV profiling, lexical retrieval and an extractive answer step that audits its own citations.
Each route caps its request body, applies per-client rate limits and a daily budget, and maps
failures to explicit, explainable states. There is no external model provider in the request
path, so there is no key to manage and no quota to exhaust.

## Modules and priorities

The first release (P0) contains the portfolio dashboard, the NLP playground, the data
explorer and the reference pages. The portfolio MVP (P1) adds the ML model studio, the deep
learning lab, the Keras and TensorFlow labs, the transformer lab, the agentic labs and the
RAG studio. Advanced research work (P2) covers dense and hybrid retrieval, reranking,
knowledge graphs and constrained agents. P2 work does not begin until P0 and P1 are stable.

## Determinism and reproducibility

Every experiment is seeded. Train/test splits are generated from a recorded seed, so the
same dataset and configuration produce the same metrics. The feature scaler is fitted on
the training rows only, which prevents information from the test split leaking into
training. Cross-validation is computed on the training pool, leaving the hold-out set
untouched.

## Storage

Version one has no database. Sample data ships with the repository, uploads are processed
in memory and experiment artifacts are local files. A database is introduced only when a
concrete requirement appears, such as saved experiments across sessions or private
document collections.

## Deployment

The public site is a Next.js application deployed on Vercel's Hobby plan. Heavy training
and Python experiments run locally, and their results are exported as artifacts. The
public site must remain useful without a GPU and without a database.
