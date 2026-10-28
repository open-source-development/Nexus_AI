export type ModuleStatus = "live" | "experimental" | "planned";

export type NavItem = {
  href: string;
  label: string;
  short: string;
  description: string;
  icon: string;
  status: ModuleStatus;
  priority: "P0" | "P1" | "P2";
  runMode: "browser" | "server" | "hybrid";
};

export const MODULES: NavItem[] = [
  {
    href: "/nlp",
    label: "NLP Playground",
    short: "NLP",
    description:
      "Unicode-aware tokenization, stop words, n-grams, bag-of-words, TF-IDF and cosine similarity — all computed in your browser.",
    icon: "Type",
    status: "live",
    priority: "P0",
    runMode: "browser",
  },
  {
    href: "/data-explorer",
    label: "Data Explorer",
    short: "Data",
    description:
      "Parse a CSV, infer column types, measure missingness, compute descriptive statistics and plot distributions.",
    icon: "Table2",
    status: "live",
    priority: "P0",
    runMode: "browser",
  },
  {
    href: "/ml-studio",
    label: "ML Model Studio",
    short: "ML",
    description:
      "Leakage-safe train/test splits, scaled features, regression and classification with cross-validated metrics.",
    icon: "LineChart",
    status: "live",
    priority: "P1",
    runMode: "browser",
  },
  {
    href: "/deep-learning",
    label: "Deep Learning Lab",
    short: "Deep",
    description:
      "Forward pass, backpropagation, SGD vs Adam and loss curves on a small CPU-scale neural network.",
    icon: "Brain",
    status: "live",
    priority: "P1",
    runMode: "browser",
  },
  {
    href: "/transformer-lab",
    label: "Transformer Lab",
    short: "Attn",
    description:
      "Token IDs, embeddings, positional encodings, Q/K/V, causal masks and multi-head attention heatmaps.",
    icon: "Network",
    status: "live",
    priority: "P1",
    runMode: "browser",
  },
  {
    href: "/keras-lab",
    label: "Keras Lab",
    short: "Keras",
    description:
      "High-level neural network API with layers, models, callbacks and reproducibility controls. Deterministic implementations for education.",
    icon: "Brain",
    status: "planned",
    priority: "P2",
    runMode: "browser",
  },
  {
    href: "/tensorflow-lab",
    label: "TensorFlow Lab",
    short: "TF",
    description:
      "Tensor operations, autograd basics, computational graphs and GPU-style parallelism concepts in pure TypeScript.",
    icon: "Network",
    status: "planned",
    priority: "P2",
    runMode: "browser",
  },
  {
    href: "/agentic-ai",
    label: "Agentic AI",
    short: "Agentic",
    description:
      "Planner-executor loops, tool use, memory and reflection. Deterministic agent scaffolding with observable traces.",
    icon: "Sparkles",
    status: "experimental",
    priority: "P1",
    runMode: "hybrid",
  },
  {
    href: "/ai-agents",
    label: "AI Agents",
    short: "AI Agents",
    description:
      "Tool-using agents with observable traces. Plan, call tools, remember context and inspect every step.",
    icon: "Sparkles",
    status: "experimental",
    priority: "P1",
    runMode: "hybrid",
  },
  {
    href: "/langchain-lab",
    label: "LangChain Lab",
    short: "LangChain",
    description:
      "Chains, retrievers, prompts and memory abstractions. Educational implementations without external dependencies.",
    icon: "FileSearch",
    status: "planned",
    priority: "P2",
    runMode: "browser",
  },
  {
    href: "/langgraph-lab",
    label: "LangGraph Lab",
    short: "LangGraph",
    description:
      "Stateful graphs for multi-step workflows, conditional edges and human-in-the-loop checkpoints.",
    icon: "Network",
    status: "planned",
    priority: "P2",
    runMode: "browser",
  },
  {
    href: "/ai-lab",
    label: "Use AI",
    short: "AI",
    description:
      "Server-side generation with an allowlisted task registry, schema validation, quotas and a deterministic fallback. Optional provider, clearly labelled.",
    icon: "Sparkles",
    status: "experimental",
    priority: "P1",
    runMode: "hybrid",
  },
  {
    href: "/rag-studio",
    label: "RAG Studio",
    short: "RAG",
    description:
      "Chunk documents, retrieve with BM25 + TF-IDF, then synthesise a cited answer that is validated against source IDs.",
    icon: "FileSearch",
    status: "experimental",
    priority: "P1",
    runMode: "hybrid",
  },
  {
    href: "/concepts",
    label: "Concepts",
    short: "Learn",
    description:
      "Plain English explanations of NLP, Keras, TensorFlow, tokenization, attention, agents, LangChain and LangGraph.",
    icon: "BookOpen",
    status: "live",
    priority: "P0",
    runMode: "server",
  },
  {
    href: "/architecture",
    label: "Architecture",
    short: "Docs",
    description:
      "Scope gates, cost policy, capacity plan, security model, evaluation plan and the decision log.",
    icon: "BookOpen",
    status: "live",
    priority: "P0",
    runMode: "server",
  },
];

export const SITE = {
  name: "NEXUS AI",
  tagline: "Modular AI research laboratory",
  description:
    "A free-tier-conscious AI laboratory: deterministic NLP and data tools, classical ML, neural-network and attention internals, plus an optional grounded Gemini layer.",
  version: "3.0.0",
  repo: "https://github.com/",
};

export const PILLARS = [
  {
    title: "Real computation, not mock-ups",
    body: "Tokenizers, TF-IDF, CSV statistics, regressions, backpropagation and attention are implemented in TypeScript and unit-tested. Nothing is a screenshot of a result.",
  },
  {
    title: "Reproducible by default",
    body: "Every experiment is seeded, every split is explicit, and every metric is computed from the same data you can inspect in the UI.",
  },
  {
    title: "Graceful without a provider",
    body: "Generative features are optional. Remove the API key and the lab still works — the fallback is labelled, not disguised as a model answer.",
  },
  {
    title: "Bounded and observable",
    body: "Inputs are size-limited, server routes are rate-limited, timeouts are enforced and failures map to explainable states.",
  },
];
