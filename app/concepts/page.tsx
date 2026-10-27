import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "Concepts",
  description: "Plain English explanations of the core ideas used across NEXUS AI.",
};

export default function ConceptsPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="Reference"
        title="Concepts"
        description="Small, practical definitions for the techniques used in the labs."
        status="live"
        priority="P0"
        runMode="server"
      />
      <div className="shell py-10 space-y-8">
        {[
          ["NLP", "Natural Language Processing: turning text into tokens, vectors and statistics. Tokenization splits text into words/subwords, stop-words are removed, and TF-IDF weights terms by rarity."],
          ["Tokenization", "Splitting text into units called tokens. Unicode-aware, with options for lowercasing, diacritic folding and punctuation handling."],
          ["TF-IDF", "Term Frequency–Inverse Document Frequency. Scores how important a term is to a document in a collection."],
          ["Cosine Similarity", "Angle between two vectors. Used to measure how similar two documents are."],
          ["BM25", "A probabilistic ranking function for information retrieval. Ranks documents by term frequency and document length normalization."],
          ["RAG", "Retrieval-Augmented Generation. Retrieve relevant passages then generate an answer with citations."],
          ["Keras", "High-level API for building neural networks. Layers, models, callbacks and reproducibility."],
          ["TensorFlow", "Library for tensors, autograd and computational graphs. Concepts include ops, gradients and graph execution."],
          ["Attention", "Mechanism that weights input tokens by relevance. Q/K/V attention and causal masking in transformers."],
          ["Transformer", "Architecture built on self-attention, positional encodings and feed-forward layers."],
          ["Agentic AI", "Agents that plan, use tools, remember and reflect. Planner-executor loops with observable traces."],
          ["LangChain", "Framework for chaining prompts, retrievers and memory. Composable components for LLM applications."],
          ["LangGraph", "Stateful graph framework for multi-step workflows with conditional edges and checkpoints."],
        ].map(([title, desc]) => (
          <div key={title} className="panel p-5">
            <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
            <p className="mt-2 text-sm text-slate-300">{desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}
