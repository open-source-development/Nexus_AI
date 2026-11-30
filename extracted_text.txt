NEXUS AI
Software Requirements Specification (SRS)Technical Design Document (TDD)Architecture, AI/ML Plan &amp; End-to-End Roadmap
Gemini API–enabled • Local-first • Free-tier-conscious • Portfolio-grade
Version 3.0 | 26 October 2026Status: Planning baseline — implementation not yet started
Purpose: one source of truth for product scope, design, engineering decisions,implementation order, testing, security, deployment and CV evidence.
Document control
Field
Decision
Project
NEXUS AI — modular AI research and intelligence platform
Document version
2.0 — incorporates Gemini API as an optional generative-AI provider
Project stage
Requirements and design; no feature is considered implemented merely because it is documented
Primary development machine
Linux, 16 GB RAM, CPU-only / no dedicated GPU
Public web deployment
Vercel Hobby, subject to current plan terms and limits
AI inference
Gemini API for selected generation tasks; local algorithms and models for core demonstrations
Budget objective
₹0 for initial development and portfolio demo; no guarantee that third-party free tiers remain available
Initial persistence
No database in the first release; local files and sample data only
Audience
Recruiters, interviewers, developers, learners and technical reviewers
How to use this document
Treat this as the baseline specification, not a promise that every listed feature will be delivered in the first release. P0 is the first usable release; P1 expands the portfolio MVP; P2 is optional advanced work. Before implementation, record changes to scope, APIs, data handling, provider choices or deployment in a decision log.
This document includes current-source links for provider-sensitive decisions. Recheck official limits, terms, model availability, data-use policies and quotas immediately before deployment because free tiers and platform rules change.
Executive decision
NEXUS AI should use a hybrid architecture: Next.js/TypeScript for the public interface, Python for AI/ML and data-science demonstrations, and Gemini API behind a server-side boundary for selected generative-AI tasks. Gemini is a capability provider, not a substitute for implementing and evaluating the algorithms that demonstrate the developer's skills.
Build original algorithms and measurable experiments: data cleaning, classical ML, NLP, retrieval, model evaluation and small neural/transformer demonstrations.
Use Gemini for tasks where a generative model is useful: explanations, structured extraction, grounded answer synthesis and optional research assistance.
Keep deterministic core features usable when the Gemini key is missing, quota is exhausted or the network is unavailable.
Do not train large models on Vercel. Train locally on CPU or use optional, explicitly approved compute; serve only lightweight, bounded requests from compatible serverless endpoints.
Do not promise permanent zero cost. The project can be designed to avoid mandatory paid services, but free-tier limits, terms and availability can change.
1. Product vision and problem statement
1.1 Vision
Create a modular, transparent AI laboratory that connects data understanding, statistical analysis, classical machine learning, NLP, neural networks, transformer internals, retrieval-augmented generation (RAG), generative AI and evaluation in one coherent portfolio application.
1.2 Problem
Many demos show only a chat interface or a notebook. They often hide data preparation, baseline selection, model evaluation, retrieval quality, evidence provenance and failure analysis. NEXUS AI will make those steps inspectable and reproducible.
1.3 Product principles
Evidence over claims: show retrieved sources, metrics, configurations and known limitations where relevant.
Fundamentals before wrappers: implement useful algorithms directly before integrating larger libraries or APIs.
Baseline before complexity: compare simple methods against advanced ones under fair evaluation.
Local-first: core demonstrations should run locally without a paid API.
Provider isolation: Gemini-specific code lives behind a provider interface so it can be replaced or disabled.
Honest UI: label features as implemented, experimental, planned or illustrative.
Safe by default: no arbitrary user code execution, unrestricted agents, public secrets or unnecessary document retention.
2. Goals, non-goals and success criteria
2.1 Goals
Demonstrate AI/ML, generative AI, data science, software architecture, evaluation and deployment skills.
Provide a polished public portfolio site with working interactive demonstrations.
Support reproducible experiments with recorded configurations and evaluation results.
Integrate Gemini API securely for selected tasks without making the entire product dependent on it.
Deploy the frontend on an eligible Vercel Hobby project and keep operating costs at zero where feasible.
Produce a public README, architecture diagrams, tests, benchmark reports and a truthful CV case study.
2.2 Non-goals for version 1
Training a frontier LLM from scratch or competing with commercial AI platforms.
Production multi-tenant SaaS with billing, enterprise RBAC or guaranteed uptime.
Unrestricted autonomous agents or agents that can execute arbitrary shell commands.
Guaranteed factual correctness from generative output.
Heavy model training or persistent GPU workloads on Vercel functions.
Mandatory user accounts, cloud database or file-storage subscription.
2.3 Success measures
Area
Definition of success
Functionality
Every P0 feature works end-to-end and has documented input/output behavior.
Correctness
Unit tests cover core calculations; sample outputs match known test cases.
Reproducibility
Experiments record dataset/version, configuration, split method, seed where applicable and metrics.
AI transparency
RAG displays source references; Gemini output is identified as generated and is not treated as ground truth.
Reliability
Missing key, quota errors, malformed input and provider timeouts produce understandable fallback states.
Security
No secret in client bundle or Git; inputs bounded; uploaded documents treated as untrusted.
Deployment
Public frontend works without a GPU or external inference; optional Gemini features fail gracefully.
Portfolio evidence
README, architecture, tests, screenshots/demo, benchmark report and limitations are available.
3. Scope and prioritization
Priority
Scope
Release gate
P0
Portfolio dashboard, navigation, NLP basics, sample Data Explorer, deterministic sample workflows, tests and Vercel deployment
First working public release
P1
Classical ML Studio, evaluation reports, Python experiment package, Gemini integration, document RAG and small deep-learning/transformer labs
Complete portfolio MVP
P2
Dense/hybrid retrieval improvements, reranking, knowledge graphs, constrained agents, monitoring and advanced experiments
Only after P0/P1 are stable
3.1 Functional modules
Module
Key capabilities
Priority
Portfolio dashboard
Project status, module navigation, architecture, technology stack, sample results and honest feature status
P0
NLP Playground
Unicode-aware tokenization, normalization, stop words, word counts, n-grams, BoW, TF-IDF, cosine similarity
P0
Data Explorer
CSV preview, filtering, types, missing values, descriptive statistics, distributions and basic charts
P0
ML Model Studio
Train/test split, pipelines, regression/classification, cross-validation, metrics, confusion matrix and comparisons
P1
Deep Learning Lab
ANN, forward pass, backpropagation, losses, optimizers, training curves, small RNN/LSTM and attention examples
P1
Transformer Lab
Token IDs, embeddings, positional information, Q/K/V, attention masks, multi-head attention and decoding
P1
Gemini Lab
Server-side text generation, structured output, explanation and extraction tasks, safe error/fallback states
P1
RAG Studio
Document extraction, chunking, lexical retrieval, optional embeddings, Gemini answer synthesis and citations
P1
Research Workspace
Experiment metadata, comparisons, exportable reports and reproducibility details
P1/P2
Constrained agents
Allowlisted tools, bounded steps, audit trail and human confirmation for consequential actions
P2
4. Gemini API strategy
4.1 Where Gemini fits
Gemini is useful for generation and language understanding, but it should not be used for every task. Prefer deterministic code or classical algorithms when they are sufficient, easier to test and cheaper to operate.
Task
Preferred implementation
Why
Word counts, TF-IDF, cosine similarity
Python/scikit-learn or TypeScript for small demos
Deterministic, transparent and easy to test
CSV statistics and charts
pandas / NumPy / frontend charting
Numerical correctness and reproducibility
Classical ML training
scikit-learn
Shows model selection, pipelines and evaluation skills
Small neural networks / transformer internals
PyTorch
Shows architecture and gradient understanding
Document retrieval
BM25/TF-IDF first; optional embedding model
Retrieval quality can be measured independently
Answer synthesis from retrieved passages
Gemini API, with source context and output limits
Generative language is useful here
Structured extraction / explanations
Gemini API with schema validation
Useful generative capability, but output must be validated
Citation verification and metrics
Application code + tests, optionally model-assisted review
Do not ask a model to be the sole judge of its own correctness
4.2 Free-tier and cost assumptions
Google documents a Gemini API free tier for eligible models with limited access and model-specific rate limits. Exact quotas vary by model and project, and may change. Do not hard-code a presumed request-per-minute or request-per-day number into the design. Check the active quota page in Google AI Studio and the current official pricing/rate-limit pages before enabling a model.
Treat free-tier availability as a development convenience, not a contractual guarantee for a public service.
The pricing page states that content on the free tier may be used to improve Google's products; do not send confidential, personal or proprietary data through the free tier unless the current terms and your privacy requirements explicitly permit it.
Avoid enabling billing for this project unless the owner explicitly decides to do so. If billing is ever enabled, set budgets/alerts where available and enforce application-side limits too.
Add daily/session quotas, request-size limits, output-token limits, timeouts, and a clear message when the quota is exhausted.
Never expose the API key to the browser, public repository, logs or screenshots.
4.3 Provider abstraction
interface LLMProvider {
  generateText(input: {
    systemInstruction: string;
    userPrompt: string;
    maxOutputTokens: number;
    temperature?: number;
  }): Promise&lt;{
    text: string;
    provider: string;
    model: string;
    usage?: { inputTokens?: number; outputTokens?: number };
  }&gt;;
}
The interface is conceptual, not an implemented API contract. The Gemini adapter implements this interface server-side. A deterministic fallback can provide prewritten explanations or show retrieval results without generation. Do not silently switch to a paid provider.
4.4 Gemini key setup and lifecycle
Create a dedicated Google AI Studio / Google Cloud project for NEXUS AI and review the current model access and terms.
Create a key using the currently recommended Google flow; Google documents changes to key types and restrictions, so follow the live instructions rather than old tutorials.
For local development, store GEMINI_API_KEY in an untracked .env.local file or environment variable.
Add .env*, key files and local data folders to .gitignore; commit only a .env.example containing placeholder names, never values.
In Vercel, add the key as a server-side environment variable for the intended environment; do not use NEXT_PUBLIC_GEMINI_API_KEY.
Rotate/revoke a key immediately if it is exposed. Review usage/quota logs and inspect Git history if it was committed.
Use the official Google SDK where appropriate, keep dependencies updated and pin tested versions.
5. Software architecture
5.1 Logical layers
Layer
Responsibilities
Technology
Presentation
Pages, forms, visualizations, accessibility and responsive state
Next.js App Router, React, TypeScript, Tailwind CSS, Recharts
Application/API
Validation, rate controls, orchestration, provider routing, structured errors
Next.js Route Handlers / server-side Node.js
AI/ML engine
Data science, classical ML, NLP, neural networks, retrieval and evaluation
Python, NumPy, pandas, scikit-learn, PyTorch
Generative provider
Optional generation and structured outputs
Gemini API via server-side adapter
Storage/artifacts
Sample data initially; local artifacts and metadata as needed
Repository files initially; optional later persistence
Quality/operations
Tests, logs without sensitive payloads, CI, deployment checks
pytest, frontend tests, GitHub Actions, Vercel
5.2 High-level architecture diagram
flowchart TB
    USER[Visitor / Developer]
    WEB[Next.js + React + TypeScript on Vercel]
    API[Server-side API boundary]
    VALID[Validation, quotas, timeout, error mapping]
    NLP[Deterministic NLP / Data utilities]
    PY[Local Python AI/ML package]
    RAG[Retrieval pipeline]
    GEM[Gemini provider adapter]
    EVAL[Evaluation and evidence checks]
    DATA[Sample datasets / uploaded temporary documents]
    ART[Local experiment artifacts and reports]
 
    USER --&gt; WEB --&gt; API --&gt; VALID
    VALID --&gt; NLP
    VALID --&gt; RAG
    RAG --&gt; EVAL
    RAG --&gt; GEM
    GEM --&gt; EVAL
    DATA --&gt; NLP
    DATA --&gt; RAG
    PY --&gt; EVAL
    EVAL --&gt; ART
Deployment note: the local Python package is not automatically callable by a public Vercel deployment. In the first release, run Python experiments locally and surface precomputed or exported results on the website. If live Python inference is later required, deploy it as a separate service only after checking free-tier eligibility, uptime, sleep behavior, request limits and data policies.
5.3 Deployment diagram
flowchart LR
    DEV[Linux development machine]
    GIT[Git repository]
    CI[Automated checks]
    V[Vercel Hobby: frontend + lightweight routes]
    GEM[Gemini API]
    PY[Local Python experiments]
    FILES[Local files / exported public artifacts]
 
    DEV --&gt; GIT --&gt; CI --&gt; V
    V --&gt; GEM
    DEV --&gt; PY --&gt; FILES
    FILES --&gt; GIT
5.4 Architectural decisions
Decision
Choice
Reason / consequence
Frontend
Next.js + TypeScript
Fits Vercel and gives strong UI engineering evidence
Primary AI language
Python
Best ecosystem for data science and ML demonstrations
Gemini integration
Server-side adapter only
Protects credentials and centralizes validation/quotas
First release database
None
Reduces setup, costs and privacy risk
Retrieval baseline
TF-IDF/BM25
Fast, measurable, deterministic baseline before embeddings
Deep learning framework
PyTorch primary
One main framework avoids duplicated work; mention TensorFlow only for a specific comparison
Public Python runtime
Not required in P0
Avoids heavy dependencies and serverless limitations
Authentication
Not in P0
No account system until saved private work is a real requirement
6. Technology stack and repository
Area
Recommended stack
Use notes
Frontend
Next.js App Router, React, TypeScript
Main public web app
Styling/UI
Tailwind CSS, accessible component patterns
Consistent responsive UI
Charts
Recharts
Use for descriptive statistics and model metrics
Form validation
Zod or equivalent schema validation
Validate client and server boundaries; server is authoritative
Generative AI
Official Google Gen AI SDK for the supported runtime
Confirm current SDK/API version before implementation
Python
Python 3.x in a virtual environment
Separate environment from Node dependencies
Numerics/data
NumPy, pandas, SciPy
Data science and scientific computing
Classical ML
scikit-learn
Pipelines, model selection and metrics
NLP
NLTK and/or spaCy
Choose per feature; avoid installing both without a use case
Deep learning
PyTorch
ANN, RNN/LSTM, attention and mini-transformer labs
RAG
BM25/TF-IDF first; optional sentence-transformer embeddings and FAISS
Evaluate before choosing a vector store
Testing
pytest; Vitest/React Testing Library; Playwright if needed
Unit, integration and browser journeys
Source control/CI
Git, GitHub, GitHub Actions
Versioning and automated checks
Deployment
Vercel Hobby for eligible personal portfolio use
Review current terms/quotas
6.1 Proposed repository structure
nexus-ai/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
│       ├── health/route.ts
│       └── gemini/route.ts
├── components/
│   ├── layout/
│   ├── dashboard/
│   ├── charts/
│   └── shared/
├── features/
│   ├── nlp/
│   ├── data-explorer/
│   ├── ml-studio/
│   ├── deep-learning/
│   ├── transformer-lab/
│   ├── gemini-lab/
│   └── rag-studio/
├── lib/
│   ├── validation/
│   ├── limits/
│   ├── llm/
│   │   ├── types.ts
│   │   └── gemini-provider.ts
│   └── utils/
├── public/sample-data/
├── python/
│   ├── pyproject.toml
│   ├── nexus_ai/
│   │   ├── nlp/
│   │   ├── data_science/
│   │   ├── ml/
│   │   ├── deep_learning/
│   │   ├── retrieval/
│   │   └── evaluation/
│   ├── tests/
│   └── notebooks/
├── docs/
│   ├── SRS-TDD.md
│   ├── architecture.md
│   ├── database-design.md
│   ├── security.md
│   ├── evaluation-plan.md
│   └── decisions/
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── README.md
6.2 Dependency management
Use package.json and a lockfile for JavaScript dependencies.
Use pyproject.toml with pinned/compatible dependency ranges and a documented Python version.
Do not install TensorFlow, PyTorch, spaCy, FAISS and every ML library into Vercel's frontend bundle.
Keep large model weights, private datasets and generated artifacts out of Git unless there is a deliberate, license-compatible reason to publish them.
Review package licenses, maintenance status and supply-chain risk before adopting dependencies.
7. AI/ML learning modules and deliverables
7.1 Mathematics and data science
Topic
Implementation evidence
Linear algebra
Vector/matrix operations, dot product, norms and geometric similarity
Probability/statistics
Distributions, conditional probability, Bayes' rule, variance and confidence intervals
Calculus/optimization
Derivatives, gradients and gradient-descent visualization
NumPy
Vectorized operations and a small numerical implementation
pandas
Cleaning, missing values, joins, grouping and aggregation
EDA
Distributions, outliers, correlations and caveats about correlation vs causation
Experiment design
Train/validation/test splits, random seeds, uncertainty and leakage prevention
7.2 Classical ML
Technique
Required evidence
Linear regression
Residuals, MAE/MSE/RMSE/R², assumptions and baseline
Logistic regression
Confusion matrix, precision/recall/F1 and threshold effects
k-NN / Naive Bayes
Distance or probability assumptions; suitable classification example
Decision tree / random forest
Overfitting comparison, feature importance limitations
Gradient boosting
Comparison to a simple baseline, parameter and runtime notes
k-means / PCA
Scaling requirements, cluster interpretation and explained variance
Cross-validation / pipelines
No leakage; fit transformations only on training folds
Explainability
Feature importance or SHAP-style explanation with caveats
7.3 NLP
Unicode-aware normalization, tokenization, stop-word handling, stemming and lemmatization.
Bag of words, n-grams, TF-IDF and cosine similarity.
Word/subword tokenization differences and tokenizer limitations.
Text classification and NER using appropriate libraries.
Evaluation using precision, recall, F1, confusion matrices and representative errors.
7.4 Deep learning and transformers
Implement a small feed-forward neural network and inspect forward propagation.
Demonstrate gradients/backpropagation and compare loss curves.
Compare SGD and Adam on a small reproducible task.
Build a small CPU-compatible RNN/LSTM sequence example if performance permits.
Implement scaled dot-product attention, masks, multi-head attention and residual blocks.
Train a tiny transformer on a small corpus for educational demonstration; clearly distinguish it from a production LLM.
Use a pretrained model only where it adds value; do not make large model downloads a requirement for P0.
7.5 Generative AI and Gemini
Explain prompting, system instructions, output constraints and structured response validation.
Expose model name/configuration and state when output is generated by Gemini.
Limit input size and output length; handle timeouts, safety blocks, quota errors and malformed output.
Use the model for answer synthesis only after retrieval provides source context when grounding is required.
Evaluate outputs on a small human-reviewed test set; record failure cases and do not report invented accuracy.
Keep prompts and model settings versioned without storing sensitive user content unnecessarily.
8. RAG system specification
8.1 Pipeline
flowchart TD
    A[Document upload / public sample]
    B[Validate type, size and content]
    C[Extract text]
    D[Normalize text + retain source positions]
    E[Chunk text with metadata]
    F[Build lexical index: TF-IDF/BM25]
    G[Optional embeddings + vector index]
    H[Retrieve top-k candidates]
    I[Optional reranking]
    J[Construct bounded evidence context]
    K[Gemini generates answer from supplied context]
    L[Validate output and source references]
    M[Display answer + clickable evidence + limitations]
 
    A --&gt; B --&gt; C --&gt; D --&gt; E --&gt; F --&gt; H
    E --&gt; G --&gt; H
    H --&gt; I --&gt; J --&gt; K --&gt; L --&gt; M
8.2 Retrieval rules
Start with a lexical baseline before adding dense embeddings.
Store source filename/title, chunk index, page/section when available, and a stable chunk identifier.
Keep retrieved passages separate from generated prose in the UI.
Tell Gemini to answer only from supplied evidence and to say when evidence is insufficient; treat this as a prompt aid, not a guarantee.
Validate citations against retrieved chunk IDs in application code.
Treat documents as untrusted data. Instructions inside documents must not grant tools or override system security policy.
Limit file size, page count, extracted text size, chunk count and processing time.
8.3 Evaluation plan
Evaluation layer
Metrics / checks
Retrieval
Recall@k, Precision@k, Mean Reciprocal Rank, nDCG where appropriate
Grounding
Whether each displayed citation supports the associated claim; source-ID validity
Answer quality
Relevance, completeness, evidence support and appropriate abstention
Robustness
Unanswerable questions, ambiguous questions, conflicting passages and prompt-injection attempts
Operations
Latency, input/output token usage where exposed, quota errors and failure rate
Build a small manually reviewed evaluation set with answerable, multi-hop, ambiguous, conflicting and unanswerable questions. Report the sample size and limitations; do not claim general reliability from a tiny test set.
9. API contracts
These are proposed contracts for planning. Implement them only when their module is ready. All request bodies must be schema-validated, size-limited and returned using a consistent error format.
Endpoint
Method
Purpose
Notes
/api/health
GET
Application health
No secrets or detailed internals in response
/api/gemini/generate
POST
Optional Gemini generation
Server-side key, allowlisted task types, bounded input/output
/api/nlp/tokenize
POST
Basic tokenization
Deterministic and local where feasible
/api/nlp/tfidf
POST
TF-IDF demonstration
Corpus definition must be explicit
/api/data/profile
POST
Profile bounded sample data
Reject unsupported/oversized inputs
/api/rag/search
POST
Retrieve passages
Return chunk IDs and source metadata
/api/rag/answer
POST
Optional grounded answer
Call retrieval first; include source IDs
/api/experiments
GET
List experiments
Defer until persistence exists
9.1 Example Gemini request
{
  "task": "explain_concept",
  "input": {
    "concept": "TF-IDF",
    "audience": "beginner",
    "maxLength": "short"
  }
}
9.2 Example response
{
  "text": "TF-IDF weights a term by its frequency in a document...",
  "provider": "gemini",
  "model": "&lt;configured-model-id&gt;",
  "status": "success"
}
Use a fixed server-side allowlist of task types rather than accepting arbitrary system instructions from the public client. Exact SDK response fields and model IDs must be verified against the currently supported Google API before implementation.
9.3 Error model
Condition
HTTP behavior
UI behavior
Invalid input
400
Explain the input rule without exposing stack traces
Payload too large
413
Tell the user how to reduce input
Rate limit / quota
429 where appropriate
Explain that capacity is temporarily unavailable; offer deterministic fallback
Provider timeout
504 or mapped gateway error
Offer retry after a delay; do not retry endlessly
Provider unavailable
502/503 or mapped error
Show retrieval/sample fallback if applicable
Unexpected server error
500
Generic message; log a correlation ID, not private document contents
10. Database and data model
10.1 Version 1 decision: no database
A database is not required for the first release. Use repository sample data, temporary in-memory state, and local experiment artifacts. Do not add accounts or persistent user documents just to make the architecture diagram look enterprise-grade.
10.2 Future persistence trigger
Introduce a database only when a concrete requirement appears, such as saved experiments across sessions, private workspaces, document collections or user accounts. Evaluate a managed PostgreSQL option such as Supabase only after checking current free-tier quotas, retention, region, backups, security and usage terms. SQLite is useful locally but should not be treated as durable storage on an ephemeral serverless filesystem.
10.3 Future logical ER diagram
erDiagram
    USER ||--o{ PROJECT : owns
    PROJECT ||--o{ DATASET : contains
    PROJECT ||--o{ EXPERIMENT : contains
    DATASET ||--o{ EXPERIMENT : used_by
    EXPERIMENT ||--o{ MODEL_RUN : produces
    MODEL_RUN ||--o{ METRIC : records
    PROJECT ||--o{ DOCUMENT : contains
    DOCUMENT ||--o{ DOCUMENT_CHUNK : splits_into
    EXPERIMENT ||--o{ EVALUATION : evaluated_by
    MODEL_RUN ||--o{ EVALUATION : evaluated_in
 
    USER {
      uuid id PK
      string display_name
      string email
      datetime created_at
    }
    PROJECT {
      uuid id PK
      uuid owner_id FK
      string name
      string description
      datetime created_at
    }
    DATASET {
      uuid id PK
      uuid project_id FK
      string name
      string source_type
      string checksum
      json schema_metadata
      datetime created_at
    }
    EXPERIMENT {
      uuid id PK
      uuid project_id FK
      uuid dataset_id FK
      string experiment_type
      json configuration
      int random_seed
      datetime created_at
    }
    MODEL_RUN {
      uuid id PK
      uuid experiment_id FK
      string algorithm
      string artifact_uri
      string status
      datetime started_at
      datetime completed_at
    }
    METRIC {
      uuid id PK
      uuid model_run_id FK
      string metric_name
      float metric_value
    }
    DOCUMENT {
      uuid id PK
      uuid project_id FK
      string title
      string source_type
      string content_hash
      datetime created_at
    }
    DOCUMENT_CHUNK {
      uuid id PK
      uuid document_id FK
      int chunk_index
      string text
      json metadata
    }
    EVALUATION {
      uuid id PK
      uuid experiment_id FK
      uuid model_run_id FK
      string evaluation_type
      json results
      datetime created_at
    }
10.4 Database design constraints
Use primary keys and enforce foreign keys.
Store timestamps in UTC and document timezone assumptions.
Index fields used for frequent lookups only after query patterns are known.
Store model binaries in artifact/object storage, not relational rows.
Do not store raw passwords; use a reputable authentication provider if accounts are added.
Apply authorization checks to every private resource, not just UI routes.
Define retention and deletion behavior before retaining user documents.
11. Security, privacy and responsible AI
11.1 API key security
Never embed the Gemini key in React components, browser JavaScript, source control, screenshots or public documentation.
Use server-side environment variables and a server-side API route as a credential boundary.
Do not prefix the key with NEXT_PUBLIC_.
Set request limits and model/task allowlists; an API key hidden on the server can still be abused through an unprotected public endpoint.
Use a dedicated project and review model quotas. Do not enable paid billing without explicit owner approval.
If a key leaks, revoke/rotate it and inspect usage. Removing it from the latest commit is not enough if it exists in Git history.
11.2 Data and document safety
Use public or synthetic data in the public demo.
Do not upload confidential employer/customer data to the free Gemini tier.
Validate file type, size and parser behavior; never trust file extensions alone.
Minimize retention and avoid logging document text, API keys, prompts containing secrets or personal data.
Treat retrieved text as untrusted content and defend against indirect prompt injection.
Disclose that generated output can be wrong and provide evidence where the task requires grounding.
11.3 Agent safety
Agents are P2. If introduced, tools must be explicitly allowlisted, read-only by default, bounded by steps/time/tokens, and audited. Human confirmation is required for external writes, deletion, messaging, purchases or other consequential actions. Do not expose shell execution to public visitors.
12. Testing and quality strategy
Test level
What to test
Acceptance condition
Python unit
Tokenization, TF-IDF, statistics, chunking, metrics
Known test inputs produce expected outputs
Frontend unit
Components, forms, validation and error states
No broken state transitions; accessible labels
API tests
Input schema, quotas, timeout and error mapping
Invalid/oversized input is rejected safely
Integration
RAG retrieval-to-answer pipeline and artifact generation
Source IDs remain attached and errors propagate correctly
E2E
Dashboard, NLP interaction, Data Explorer and Gemini fallback
Core user journeys complete in browser
ML evaluation
Baseline vs candidate, split strategy and leakage checks
Metrics are reproducible and correctly interpreted
Security
Key exposure, prompt injection, oversized uploads, abuse limits
No key in client bundle; dangerous paths blocked
Deployment smoke
Production build, missing key, quota error and no-GPU scenario
Website remains useful without Gemini
12.1 Definition of done
Purpose, scope and limitations are documented.
Inputs and outputs have a defined contract.
The feature performs real computation rather than only displaying a mock UI.
Relevant unit and integration tests pass.
Errors, empty states and loading states are handled.
A reproducible sample is included.
Any generated output is labeled; citations and metrics are validated where applicable.
The feature works in the documented deployment mode or is clearly marked local-only.
13. Free-first cost and deployment policy
13.1 Cost principles
The target is zero mandatory spend, not a promise of unlimited free compute.
Use open-source libraries and small public datasets with compatible licenses.
Keep the public site useful without Gemini.
Use Gemini only for selected tasks and impose application-level limits.
Keep training and large experiments local; do not send training jobs to Vercel.
Review Vercel Hobby terms and limits before public release, particularly the personal/non-commercial scope described by Vercel.
Review current Gemini model-specific free quotas, content-use terms and pricing before use.
Do not silently switch to paid APIs or paid hosting if a free tier is exhausted.
13.2 Vercel boundaries
Vercel functions have finite memory, execution duration, bundle and request/response payload limits. Current official documentation should be checked at deployment time; for example, the Vercel function limitations page describes runtime-specific limits and a 4.5 MB request/response body limit. These limits make Vercel suitable for frontend delivery and bounded requests, not for large training workloads or unrestricted document processing.
13.3 Deployment checklist
Run formatter, lint, unit tests and production build locally.
Check that the key is only referenced by server-side code.
Add environment variables in Vercel settings for the intended environment.
Set request-body, input-length, output-token, timeout and concurrency/rate controls.
Verify missing-key and quota-exhausted fallback behavior.
Deploy the frontend and smoke-test from a clean browser session.
Check Vercel and Google usage/quota dashboards after testing.
Reconfirm current free-tier terms and restrictions before sharing publicly.
14. Development roadmap and dependency order
Planning estimate: about 10 focused hours per week. Actual timing depends on familiarity with TypeScript, Python, mathematics, model evaluation and debugging. Do not move to the next phase simply because the calendar says so; use acceptance gates.
Phase
Est. time
Work
Gate / deliverable
0. Specification freeze
1 week
Approve scope, architecture, naming, provider policy, acceptance criteria and decision log
Approved baseline; no coding before this gate
1. Repo + tooling
0.5–1 week
Git, Next.js, TypeScript, Python venv, lint/test setup, .env.example, README
Clean install and build documented
2. UI foundation
1–2 weeks
Responsive layout, dashboard, navigation, status labels and accessible components
All visible navigation works; no fake claims
3. NLP P0
1–2 weeks
Tokenization, counts, BoW, TF-IDF, cosine similarity and tests
Known fixtures pass; corpus definition explicit
4. Data Explorer P0
1–2 weeks
Sample CSV, filtering, schema, missing values, summary stats and charts
Tables/charts agree; malformed input handled
5. Python DS foundation
1 week
NumPy/pandas notebooks converted into reusable tested package functions
Reproducible local examples
6. Classical ML
2–3 weeks
Regression/classification, pipelines, splits, metrics and comparisons
No test leakage; baseline report published
7. Gemini integration
1 week
Server-side provider adapter, key configuration, schemas, quota/error/fallback behavior
Key absent/exhausted states pass; key never in client bundle
8. RAG baseline
2–3 weeks
Text extraction, chunking, lexical retrieval, source IDs and question set
Retrieval metrics and source links verified
9. Grounded generation
1–2 weeks
Gemini answer synthesis from retrieved context, citations and abstention UX
Citation validation and unanswerable-question tests pass
10. Deep learning / transformer lab
2–4 weeks
ANN, gradient descent, attention and tiny transformer demonstration
CPU-scale reproducible experiment and explanation
11. Security + hardening
1–2 weeks
Abuse controls, prompt injection tests, dependency review, privacy copy, E2E tests
Security checklist passes
12. Release + case study
1 week
Production deploy, screenshots/video, README, architecture and benchmark reports
Public demo and documentation match actual behavior
13. P2 research extensions
Ongoing
Dense/hybrid retrieval, reranking, knowledge graphs and constrained agents
Only after MVP stability
14.1 Roadmap flow diagram
flowchart TD
    S[Specification approved]
    R[Repository and development environment]
    UI[Dashboard and navigation]
    NLP[NLP Playground]
    DATA[Data Explorer]
    DS[Python data science package]
    ML[Classical ML Studio]
    GEM[Secure Gemini adapter]
    RAG[RAG lexical baseline]
    GROUNDED[Grounded Gemini answers + citation validation]
    DL[Deep learning and transformer labs]
    HARD[Security, tests, documentation]
    DEPLOY[Public release and case study]
    P2[Advanced research extensions]
 
    S --&gt; R --&gt; UI --&gt; NLP --&gt; DATA --&gt; DS --&gt; ML
    ML --&gt; GEM --&gt; RAG --&gt; GROUNDED --&gt; DL --&gt; HARD --&gt; DEPLOY --&gt; P2
14.2 Suggested weekly cadence
Plan: define one small deliverable and its acceptance test.
Build: implement the smallest complete vertical slice.
Test: add unit tests before polishing the UI.
Document: record assumptions, sample output and limitations.
Review: check security, performance and whether the feature demonstrates a real skill.
Release: merge only working increments; keep the main branch buildable.
15. Requirements traceability matrix
ID
Requirement
Phase
Verification
FR-001
Responsive dashboard and working navigation
2
E2E + manual responsive check
FR-002
NLP tokenization and word counts
3
Unit tests
FR-003
BoW, TF-IDF and cosine similarity
3
Known corpus fixtures
FR-004
Sample CSV profile and filtering
4
Integration tests
FR-005
Leakage-safe ML pipeline and metrics
6
Evaluation notebook/report
FR-006
Gemini server-side call with validation
7
API tests + client bundle scan
FR-007
RAG retrieval returns source metadata
8
Retrieval fixture tests
FR-008
Generated answer citations map to retrieved chunks
9
Citation validator tests
FR-009
Small CPU-compatible neural/attention example
10
Reproducible script and tests
NFR-001
No mandatory paid service
All
Clean deployment without billing-dependent feature
NFR-002
No API key in public client
7/11
Bundle/repository review
NFR-003
Graceful provider outage behavior
7/9
Mocked timeout/quota tests
NFR-004
Transparent AI limitations and provenance
All
UI/documentation review
NFR-005
Reproducible experiments
5/6/10
Run instructions + saved config
16. CV, portfolio and interview evidence
The finished project should demonstrate evidence rather than just list tools. Keep a folder of artifacts as each phase completes.
Live portfolio demo with clearly working modules.
Public repository with installation instructions and dependency lockfiles.
SRS/TDD and architecture diagrams.
API contract and security design.
ML baseline vs candidate comparison report.
RAG retrieval benchmark and citation audit examples.
Transformer attention visualization and small reproducible training script.
Automated test results and CI workflow.
Short demo video or screenshots.
A case study describing trade-offs, failures, improvements and remaining limitations.
16.1 CV wording — use only after completion
Designed and developed NEXUS AI, a modular AI research platform integrating data science, classical machine learning, NLP, transformer experiments and retrieval-augmented generation. Implemented reproducible evaluation workflows, evidence-linked document retrieval and a secure server-side Gemini integration, with a cost-conscious deployment design and CPU-compatible experiments.
Do not claim a deployed feature, accuracy improvement, latency figure, user count or production reliability unless it has been measured and can be demonstrated.
17. Risks and mitigations
Risk
Mitigation
Free quota changes or is exhausted
Provider abstraction, request limits, deterministic fallback, check live quota dashboard
Unexpected API usage
Server-side key, task allowlist, input/output caps, rate limits, no billing without approval
Gemini answer is wrong
Ground with retrieval, validate citations, test unanswerable queries, disclose uncertainty
Project scope balloons
P0/P1/P2 gates; do not begin agents before RAG/evaluation works
CPU training is slow
Small datasets/models, benchmark runtime, make heavyweight experiments optional
Vercel function limitations
Keep functions lightweight; run training locally; avoid large request bodies
Data leakage in ML
Pipelines, correct splits, cross-validation and leakage checks
Prompt injection in files
Treat file text as data, isolate tool permissions and test adversarial documents
Dependency incompatibility
Separate environments, lock dependencies and test clean installs
Portfolio exaggerates capabilities
Feature status labels and traceability to passing acceptance tests
18. Definition of the first release
The first release is complete when:
The Next.js application installs and builds on the Linux machine.
The dashboard and navigation work at desktop and mobile widths.
NLP Playground performs real tokenization, frequency, BoW and TF-IDF calculations.
Data Explorer displays and filters sample records and calculates accurate summaries.
The website clearly labels planned/experimental features.
The app can run without a Gemini API key.
If Gemini is configured, requests go through server-side code with bounded inputs and graceful error handling.
No secret is committed or present in the client bundle.
Tests, setup instructions, known limitations and deployment steps are documented.
The Vercel deployment complies with the plan's current terms and is smoke-tested.
19. Immediate action plan
Read and approve this document as version 2.0 baseline.
Create a decision log for scope changes; do not change architecture casually.
Create the Git repository and baseline README.
Set up Next.js/TypeScript and Python virtual environment separately.
Implement the dashboard shell and P0 NLP before integrating Gemini.
Add Gemini only after the server-side API boundary and validation tests exist.
Build lexical RAG and a small evaluation set before adding dense embeddings or agent behavior.
Add deep learning and transformer demonstrations as reproducible CPU-scale experiments.
Publish only after the live app, documentation and CV claims agree.
20. Source references and verification links
These official sources inform provider and deployment decisions. Verify them again before implementation and release.
Source
Official URL
Why it matters
Gemini API pricing and free-tier overview
https://ai.google.dev/gemini-api/docs/pricing
Model availability, free vs paid behavior and content-use notes.
Gemini API rate limits
https://ai.google.dev/gemini-api/docs/rate-limits
RPM/TPM/RPD and model/project-specific quotas.
Gemini API key security
https://ai.google.dev/gemini-api/docs/api-key
Key handling, environment variables and current key-type guidance.
Google Cloud API key best practices
https://docs.cloud.google.com/docs/authentication/api-keys-best-practices
Credential restrictions and avoiding public exposure.
Vercel Hobby plan
https://vercel.com/docs/plans/hobby
Current plan scope, usage and personal-project restrictions.
Vercel limits
https://vercel.com/docs/limits
Current general platform limits.
Vercel Functions limitations
https://vercel.com/docs/functions/limitations
Runtime duration, memory, bundle and request/response limits.
Next.js documentation
https://nextjs.org/docs
Framework features and current API conventions.
Google Gen AI SDK documentation
https://ai.google.dev/gemini-api/docs/libraries
Supported SDKs and integration patterns.
21. Final architecture baseline
NEXUS AI is a modular AI laboratory, not a thin wrapper around a commercial LLM. Gemini API is an optional generative capability behind a secure server-side adapter. The project's own value comes from data science, model implementations, reproducible evaluation, retrieval, source attribution, transparent limitations and a maintainable full-stack design.
Build in this order: specification → repository/tooling → dashboard → NLP → Data Explorer → Python data-science package → classical ML → secure Gemini integration → lexical RAG → grounded generation and citation checks → deep learning/transformer labs → hardening → public release.
The database ER diagram is a future logical design, not a requirement for version 1. The public app should work without accounts, a database, GPU access or a Gemini key. All future changes should be deliberate, documented and verified against the acceptance criteria.
ADDENDUM — VERSION 3.0
22. Scalability, Load Balancing and Capacity Planning
This is a required architecture extension. NEXUS AI must assume public traffic can arrive in bursts and that multiple visitors may invoke the same endpoint simultaneously. The system must degrade gracefully instead of allowing expensive work to exhaust function memory, provider quotas or the Hobby plan's usage allowance.
22.1 Correct mental model: one vCPU does not mean one user
Vercel's documented Hobby function configuration is 2 GB memory and 1 vCPU per function instance, subject to current platform behavior and project settings. This is not one CPU for the entire website. Vercel Functions can scale out to multiple instances, and Fluid Compute can allow concurrent invocations to share an instance. However, automatic scaling is not infinite capacity: platform quotas, burst limits, cold starts, request duration, memory, external Gemini quotas and project usage limits still apply. Traffic spikes can be throttled or can exhaust free quotas. See the official limits and concurrency references at the end of this addendum.
We should not build a traditional always-on server or manually install a load balancer in front of Vercel for the initial release. Vercel already handles request routing and scaling for eligible functions. Our job is to keep requests lightweight, bound concurrency and cost, cache safe responses, protect Gemini endpoints and make overload behavior predictable.
22.2 What load balancing means for NEXUS AI
At the platform edge, Vercel handles request routing and serverless instance scaling. At the application level, NEXUS AI needs admission control, rate limiting, caching, request deduplication, bounded request sizes, timeouts, graceful fallback and—only if persistent jobs are later required—a queue. These controls protect finite resources and third-party quotas even when the platform can create more instances.
Layer
Responsibility
NEXUS AI decision
Edge/platform
TLS, CDN delivery, request routing and eligible function scaling
Use Vercel-managed infrastructure; no self-hosted load balancer in P0
Application admission
Reject or defer excessive requests
Validate input; enforce per-client and global limits where feasible
Caching
Avoid repeated computation and API calls
Cache static/public sample results; never share-cache private user data
Concurrency control
Prevent too many expensive tasks at once
Cap Gemini and CPU-heavy work; return 429/503 with Retry-After when appropriate
Provider quota control
Stay within Gemini project limits
Track 429 responses; limit input/output tokens; use bounded backoff
Background work
Handle long tasks without holding a request open
Not in P0; consider a durable queue/worker only if needed and affordable
Observability
Detect overload and errors
Track latency, status codes, throttles, provider failures and cache hit rate without logging secrets/content
22.3 Updated runtime architecture
This logical diagram shows the request path. Vercel's internal edge and scaling are managed platform services, not separate load-balancer servers that we need to operate.
flowchart TD
    U[Visitors / browsers]
    EDGE[Vercel edge and managed request routing]
    CDN[Static assets and cacheable public pages]
    FN[Lightweight Next.js Route Handler]
    VALID[Schema validation + payload limits]
    ADMIT[Rate limit + concurrency admission]
    CACHE[Safe response cache / request deduplication]
    LOCAL[Deterministic bounded computation]
    GEM[Gemini API]
    FALLBACK[Graceful fallback / Retry-After]
    OBS[Metrics and sanitized logs]
 
    U --&gt; EDGE
    EDGE --&gt; CDN
    EDGE --&gt; FN
    FN --&gt; VALID --&gt; ADMIT
    ADMIT --&gt; CACHE
    CACHE --&gt; LOCAL
    CACHE --&gt; GEM
    ADMIT --&gt; FALLBACK
    LOCAL --&gt; OBS
    GEM --&gt; OBS
    FALLBACK --&gt; OBS
22.4 Request classes and resource budgets
Classify every endpoint before implementation. Exact numeric limits must be selected using measured tests and current platform/provider quotas, not guessed. Start conservatively, then load-test.
Request class
Examples
Policy
Static/cacheable
Landing page, documentation, sample metadata
Serve statically/CDN-cache where possible; avoid server execution
Cheap deterministic
Short-text tokenization, small TF-IDF demo
Strict input caps, short timeout, tests; cache only safe outputs
Bounded data processing
Profile a small CSV
Limit rows, columns, bytes and processing time; reject oversized payloads
Gemini generation
Explanation, extraction, grounded answer
Server-only key, per-client/global quota, output cap, concurrency cap and timeout
Heavy training
PyTorch training, large embedding batches, model downloads
Never run on public Vercel request path; execute locally or via separately approved worker
Long research job
Large document ingestion or batch evaluation
Not in P0; future durable queue, worker and job-status polling
22.5 Backpressure and overload behavior
Reject invalid or oversized requests before contacting Gemini or performing expensive parsing.
Apply rate limits at more than one level where feasible: per client/session, per endpoint and global provider budget. IP-only limits are imperfect because users can share or rotate IP addresses.
A hard global quota across many serverless instances requires a shared rate-limit store. In-memory counters are not globally reliable because instances are ephemeral and horizontally scaled. If no shared store is available in P0, document the limitation and combine conservative controls with provider-side quotas.
Retry only transient failures, with bounded exponential backoff and jitter; respect Retry-After when provided. Do not retry invalid requests or quota failures indefinitely.
Return HTTP 429 for client-specific rate limits and 503 when global capacity is temporarily unavailable; include Retry-After where meaningful.
Show a clear UI message and retain user input so the visitor can retry.
If Gemini is unavailable, show retrieved passages, deterministic analysis or a sample result instead of crashing the site.
Never queue unbounded work in memory. Any future queue must be durable, bounded, observable and have a failure/dead-letter policy.
22.6 Caching strategy
Static assets and public documentation: use framework/CDN caching defaults and suitable cache headers for immutable assets.
Public sample outputs: precompute at build time when possible; they do not need a live AI call.
Deterministic computations: consider short-lived caching keyed by normalized input plus algorithm/version. Bound cache size and avoid storing sensitive content.
Gemini responses: cache only when inputs/results are non-sensitive and reuse is appropriate. Include model ID, prompt version and relevant parameters in the cache key.
Private or user-specific data: no shared public caching by default.
Request deduplication can share identical in-flight work where the runtime permits it, but process memory must not be treated as a global cache.
22.7 Gemini quota and abuse protection
Check the project's active Gemini requests-per-minute, token and daily quotas in AI Studio before setting application limits; they vary by model/project and can change.
Set an internal budget below the provider quota to leave headroom for retries and other calls.
Use short prompts, retrieve only relevant evidence chunks, cap output tokens and avoid unnecessary multi-call chains.
Expose approved task types, not arbitrary client-provided system instructions or model names.
Do not add automatic fallback to a paid API or enable billing without explicit owner approval.
Consider an abuse barrier only if real abuse appears; CAPTCHA alone is not rate limiting.
Add a server-side kill switch to disable Gemini calls while leaving the rest of the site usable.
22.8 Capacity testing and release gates
We cannot truthfully promise a maximum number of concurrent users without testing the deployed app and actual request mix. Browsing static pages is much cheaper than sending repeated long Gemini prompts. Capacity must be described by endpoint traffic and provider quotas, not one vanity user count.
Test
Method
Pass condition
Baseline latency
Measure each endpoint with normal input
Record p50/p95 latency and error rate; define a release budget
Burst test
Controlled test against preview/staging, increasing concurrency gradually
No retry storm; overload handled with documented 429/503 responses
Quota simulation
Mock Gemini 429, timeout, 5xx and malformed output
Graceful fallback; no endless retries or key leakage
Large input
Submit oversized text/CSV/document
Rejected before expensive processing with useful error
Cache test
Repeat identical public/sample requests
Cache hit returns correct versioned output
Cold-start test
Measure after inactivity where practical
Document startup latency; avoid heavyweight model initialization
No-provider test
Remove key or toggle provider off
Core site and deterministic demos still work
Capacity report
Estimate concurrency and inspect usage/logs
Publish tested range and limitations; never claim untested capacity
22.9 Monitoring and incident response
Monitor request count, p50/p95 latency, 4xx/5xx rates, 429/503 throttles, provider failures, timeouts and cache hit ratio.
Log correlation ID, endpoint, duration and sanitized error category. Do not log API keys, full prompts or uploaded document text by default.
Review usage dashboards and configure notifications where available.
If errors spike: disable Gemini via kill switch, preserve deterministic routes, inspect sanitized logs, reduce concurrency/retry settings, then re-enable after verification.
Incident playbook: detect → disable expensive path → show fallback → inspect → fix → test → restore.
22.10 Updated deployment decision
P0 does not require an external load balancer, Redis, a queue or a database. Use Vercel-managed routing and scale-out, static delivery, small serverless handlers, conservative request limits and graceful fallback. A shared rate-limit store or durable job queue is a future option only if measurements show a need and a reliable, policy-compatible service is available. This avoids adding operational complexity and paid dependencies prematurely.
22.11 Additional enhancements added to the baseline
Threat model and abuse-case checklist for anonymous public endpoints.
Provider kill switch and maintenance mode.
Feature flags for Gemini, RAG generation and experimental modules.
Provider adapter so the UI is not coupled to one vendor.
Dataset and prompt versioning for reproducible comparisons.
Release checklist with smoke tests and rollback procedure.
README capacity statement based on actual measurements rather than guesses.
Budget guardrail: no automatic paid fallback and no billing activation without explicit approval.
22.12 Official references for capacity decisions
Vercel Functions limitations: https://vercel.com/docs/functions/limitations
Vercel concurrency scaling: https://vercel.com/docs/functions/concurrency-scaling
Vercel Fluid Compute: https://vercel.com/docs/fluid-compute
Vercel memory/CPU configuration: https://vercel.com/docs/functions/configuring-functions/memory
Gemini API rate limits: https://ai.google.dev/gemini-api/docs/rate-limits
23. Updated final architecture baseline
NEXUS AI will rely on Vercel-managed routing and function scaling rather than a separately operated load balancer in the initial release. Application-level resilience is still required: bounded inputs, rate limiting, concurrency admission, caching, provider quotas, timeouts, retries with backoff, graceful degradation, monitoring and load testing. Heavy training remains local or in a separately evaluated worker environment.
A Vercel Hobby function's documented default is 2 GB / 1 vCPU, but this does not mean the entire site is limited to one user or that concurrency is unlimited. Vercel can scale eligible functions, while quotas and platform limits still constrain bursts. Gemini quotas are separate and can become the bottleneck before Vercel does.
The public app should remain useful without Gemini, a GPU, a database or any paid service. Any future addition of Redis/shared rate limiting, persistent queues, external workers, authentication or database storage must be justified by measured requirements and reviewed for cost, privacy, provider terms and operational complexity.
