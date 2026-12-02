# Nexus AI — Modular AI Research Laboratory

[![Build Status](https://github.com/open-source-development/nexus-ai-playground/actions/workflows/ci.yml/badge.svg)](https://github.com/open-source-development/nexus-ai-playground/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/Tests-70%20passing-brightgreen)](tests/)
[![Coverage](https://img.shields.io/badge/Coverage-100%25%20core%20engines-success)](tests/)

Nexus AI is an **enterprise-grade, open-source AI research laboratory** built for deterministic, inspectable machine learning experimentation. Every computation—tokenization, TF-IDF vectorization, statistical profiling, regression, neural network internals, attention mechanisms, and retrieval-augmented generation—executes **entirely in the client browser** or within bounded, validated server routes. No external API dependencies. No black boxes.

---

## 🎯 Why Nexus AI?

| Traditional AI Platforms | Nexus AI |
|--------------------------|----------|
| Opaque model APIs | **Transparent, inspectable algorithms** |
| Vendor lock-in & API costs | **Zero external dependencies, zero API keys** |
| Non-reproducible "magic" results | **Seeded, deterministic, auditable pipelines** |
| Hidden failure modes | **Explicit budgets, rate limits, and error states** |

---

## 🖥 Live Demo

**🌐 [https://nexus-ai-playground.vercel.app](https://nexus-ai-playground.vercel.app)** — Deployed on Vercel Hobby plan

---

## 📸 Platform Walkthrough

> Nexus AI ships with a **full light and dark theme**, persisted per-browser and respecting `prefers-color-scheme` on first load. Every screenshot below shows both variants side by side.

### Dashboard — Unified Laboratory Access
The central command surface showing all 14 modules grouped by capability tier (P0/P1/P2 scope gates).

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/home-dark.png" alt="Nexus AI Dashboard — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/home-light.png" alt="Nexus AI Dashboard — Light Theme" width="100%"></td>
</tr>
</table>

### Architecture — Decision Records & Data Flow
Living documentation of scope gates, cost policies, security boundaries, and the evidence-backed pipeline from text to cited answer.

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/architecture-dark.png" alt="Architecture View — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/architecture-light.png" alt="Architecture View — Light Theme" width="100%"></td>
</tr>
</table>

### NLP Playground — Tokenization & Linguistic Analysis
Interactive tokenizer with BPE/WordPiece visualizations, TF-IDF vectorization, and BM25 scoring—all deterministic and unit-tested.

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/nlp-dark.png" alt="NLP Playground — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/nlp-light.png" alt="NLP Playground — Light Theme" width="100%"></td>
</tr>
</table>

### Data Explorer — CSV Profiling & Statistical Analysis
Upload datasets for instant schema inference, distribution plots, correlation matrices, and regression diagnostics.

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/data-explorer-dark.png" alt="Data Explorer — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/data-explorer-light.png" alt="Data Explorer — Light Theme" width="100%"></td>
</tr>
</table>

### ML Model Studio — Classical ML in the Browser
Train and evaluate linear regression, logistic regression, k-means, and decision trees with seeded splits, cross-validation, and loss curves.

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/ml-studio-dark.png" alt="ML Model Studio — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/ml-studio-light.png" alt="ML Model Studio — Light Theme" width="100%"></td>
</tr>
</table>

### Agentic AI — Planner-Executor Loops with Observable Traces
Deterministic agent scaffolding: plan → tool call → observe → reflect. Every step is logged and inspectable in real time.

<table>
<tr><th align="center">🌙 Dark</th><th align="center">☀️ Light</th></tr>
<tr>
<td><img src="public/screenshots/agentic-ai-dark.png" alt="Agentic AI — Dark Theme" width="100%"></td>
<td><img src="public/screenshots/agentic-ai-light.png" alt="Agentic AI — Light Theme" width="100%"></td>
</tr>
</table>

---

## 🧩 Module Matrix

| Tier | Module | Path | Status | Description |
|------|--------|------|--------|-------------|
| **P0** | **Dashboard** | `app/page.tsx` | ✅ Shipped | Module registry, scope gates, navigation |
| **P0** | **NLP Playground** | `app/nlp/`, `features/nlp/` | ✅ Shipped | Tokenization, TF-IDF, BM25, linguistic analysis |
| **P0** | **Data Explorer** | `app/data-explorer/`, `features/data-explorer/` | ✅ Shipped | CSV profiling, statistics, regression diagnostics |
| **P1** | **ML Model Studio** | `app/ml-studio/`, `features/ml-studio/` | ✅ Shipped | Regression, classification, clustering, CV |
| **P1** | **Deep Learning Lab** | `app/deep-learning/`, `features/deep-learning/` | ✅ Shipped | MLP architecture, backprop, activation visualizations |
| **P1** | **Transformer Lab** | `app/transformer-lab/`, `features/transformer-lab/` | ✅ Shipped | Attention heatmaps, positional encoding, QKV projections |
| **P1** | **Keras Lab** | `app/keras-lab/`, `features/labs/KerasLab.tsx` | ✅ Shipped | Sequential/Functional API parity demos |
| **P1** | **TensorFlow Lab** | `app/tensorflow-lab/`, `features/labs/TensorFlowLab.tsx` | ✅ Shipped | Tensor ops, gradients, training loops |
| **P1** | **Agentic AI** | `app/agentic-ai/`, `features/labs/AgentLab.tsx` | ✅ Shipped | Planner-executor, tool use, memory, reflection |
| **P1** | **AI Agents** | `app/ai-agents/`, `features/labs/AgentLab.tsx` | ✅ Shipped | Tool-using agents with observable traces |
| **P1** | **LangChain Lab** | `app/langchain-lab/`, `features/labs/LangChainLab.tsx` | ✅ Shipped | Chains, retrievers, prompts, memory (no external deps) |
| **P1** | **LangGraph Lab** | `app/langgraph-lab/`, `features/labs/LangGraphLab.tsx` | ✅ Shipped | Stateful graphs, conditional edges, HITL checkpoints |
| **P1** | **RAG Studio** | `app/rag-studio/`, `features/rag-studio/`, `app/api/rag/` | ✅ Shipped | Chunking, BM25+TF-IDF retrieval, cited extraction |
| **P2** | *Dense/Hybrid Retrieval* | — | 📋 Deferred | Embedding-based retrieval, reranking |
| **P2** | *Knowledge Graphs* | — | 📋 Deferred | Entity extraction, graph construction |
| **P2** | *Constrained Agents* | — | 📋 Deferred | Formal verification, policy enforcement |
| **P2** | *Monitoring* | — | 📋 Deferred | Observability, cost tracking, alerting |

> **Scope Gates**: P2 work does not start until P0 and P1 are stable. This repository ships P0 + P1 complete.

---

## ⚙️ Engineering Principles

### 1. Real Computation, Not Mock-ups
Tokenizers, TF-IDF, CSV statistics, regressions, backpropagation, and attention are implemented in TypeScript and covered by **70 Jest unit tests**. Nothing is a screenshot of a result.

### 2. Reproducible by Default
Every experiment is seeded, every train/test split is explicit, and every metric is computed from the same data you can inspect in the UI. The scaler is fitted on training rows only; cross-validation never touches the hold-out set.

### 3. Honest About Limits
A citation proves a passage exists, not that the claim is correct. A seeded projection demonstrates a mechanism, not a trained foundation model. Capacity has not been load-tested. Every lab labels which is which.

### 4. Bounded & Observable
Inputs are size-limited, server routes are rate-limited, budgets are enforced, and failures map to explainable states—not hidden behind plausible-looking answers.

| Guardrail | Value |
|-----------|-------|
| Daily request budget | 400 / instance |
| Answer route body cap | 24 KB |
| Rate limit | Per-client, configurable |
| Type safety | `tsc --noEmit` strict mode |

---

## 🎨 Design & Theming

Nexus AI includes a **fully implemented dual-theme system** with zero flash on load:

| Feature | Implementation |
|---------|----------------|
| **Light & Dark modes** | Complete CSS custom properties for both palettes |
| **Persistence** | `localStorage['nexus-theme']` survives refreshes |
| **System preference** | Respects `prefers-color-scheme` on first visit |
| **Zero flash** | Inline `<script>` in `<head>` sets `data-theme` before paint |
| **No CSS-in-JS** | Pure CSS custom properties, zero runtime cost |

The theme switcher lives in the top-right header and updates instantly. All 14 modules support both themes — verified by the side-by-side screenshots above.

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        NEXUS AI (Client)                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ NLP Engine  │  │ ML Engines  │  │ DL/Transformer│            │
│  │ (tokenize,  │  │ (regression,│  │ (backprop,  │              │
│  │  TF-IDF,    │  │  clustering,│  │  attention) │              │
│  │  BM25)      │  │  CV)        │  │             │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
│         │               │               │                        │
│         └───────────────┼───────────────┘                        │
│                         ▼                                        │
│              ┌─────────────────────┐                             │
│              │   Agent / RAG Core  │                             │
│              │ (planner, tools,    │                             │
│              │  retrieval, cite)   │                             │
│              └─────────────────────┘                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Server Routes (Bounded)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │ /api/health │  │ /api/rag/*  │  │ /api/nlp/*  │              │
│  │             │  │ (search,    │  │ (tokenize)  │              │
│  │             │  │  answer)    │  │             │              │
│  └─────────────┘  └─────────────┘  └─────────────┘              │
│  • Schema validation (Zod)                                       │
│  • Body size caps (24 KB)                                        │
│  • Per-client rate limits                                        │
│  • Daily budget enforcement (400 req/day)                        │
└─────────────────────────────────────────────────────────────────┘
```

**No database. No authentication service. No external model provider.** State lives in the browser and in the repository.

---

## 🚀 Getting Started

### Prerequisites
- Node.js **≥ 20.9.0** (enforced by Next.js 16)
- npm / pnpm / yarn

### Local Development
```bash
# Clone
git clone https://github.com/open-source-development/Nexus_AI.git
cd Nexus_AI

# Install
npm install

# Develop (webpack for broad compatibility)
npm run dev          # http://localhost:3000

# Validate
npm run typecheck    # tsc --noEmit (strict)
npm test             # 70 Jest tests, 100% core engine coverage

# Build
npm run build        # Production build (webpack)
```

> **Note**: The dev and build scripts use `--webpack`. Turbopack requires native bindings that some locked-down environments block (`ERR_DLOPEN_FAILED`). Nothing in the app depends on the bundler.

### Python Experiments (Optional)
```bash
cd python
pip install -r requirements.txt  # numpy, scikit-learn
python -m unittest discover -s tests
```

---

## 📦 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import at [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Next.js — zero config
4. Deploy

**Live**: `https://nexus-ai.vercel.app`

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Static Export (Not Supported)
This application uses dynamic routes (`/api/*`) and server-side validation. Full static export is not supported.

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [`docs/architecture.md`](docs/architecture.md) | Layers, data flow, determinism guarantees, trade-offs |
| [`docs/security.md`](docs/security.md) | Trust boundaries, input validation, rate limiting, known limits |
| [`docs/evaluation.md`](docs/evaluation.md) | Retrieval/answer/model metrics and what is **not** measured |
| [`docs/testing.md`](docs/testing.md) | Test commands, coverage map, deliberate gaps |
| [`docs/decisions/`](docs/decisions/) | Architecture Decision Records (ADRs) |
| [`SRS-TDD.md`](SRS-TDD.md) | Extracted specification the implementation follows |

---

## 🗂 Repository Layout

```
├── app/                    # Next.js App Router pages & route handlers
│   ├── api/                # Bounded server endpoints (health, rag, nlp)
│   ├── nlp/                # NLP Playground
│   ├── data-explorer/      # Data Explorer
│   ├── ml-studio/          # ML Model Studio
│   ├── deep-learning/      # Deep Learning Lab
│   ├── transformer-lab/    # Transformer Lab
│   ├── agentic-ai/         # Agentic AI
│   ├── ai-agents/          # AI Agents
│   ├── langchain-lab/      # LangChain Lab
│   ├── langgraph-lab/      # LangGraph Lab
│   ├── rag-studio/         # RAG Studio
│   └── ...
├── components/             # Shared layout + UI primitives
├── features/               # One module per interactive feature
├── lib/                    # Deterministic engines, limits, API helpers
├── public/                 # Static assets, screenshots, sample data
├── python/                 # Local experiment package (numpy, sklearn)
├── docs/                   # Architecture, security, evaluation, ADRs
├── tests/                  # Jest test suites (70 tests)
├── scripts/                # Deterministic generation utilities
├── SRS-TDD.md              # Software Requirements Spec
└── AGENTS.md               # Agent rules for this repo
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-module`)
3. Write tests for new deterministic engines
4. Ensure `npm run typecheck && npm test && npm run build` pass
5. Open a Pull Request

**Coding standards**: TypeScript strict, ESLint + Prettier, Jest for logic, React Testing Library for UI.

---

## 📄 License

MIT License — see [`LICENSE`](LICENSE) for details.

---

## 👤 Author

**Sandeep Lohani**  
[GitHub](https://github.com/open-source-development) • [Email](mailto:osdev.admin@gmail.com)

---

> **Nexus AI** — *A working AI laboratory, not a slide deck.*  
> Every number is computed in front of you. Every answer cites the passage it came from.