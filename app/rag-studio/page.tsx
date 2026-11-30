import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { RagStudio } from "@/features/rag-studio/RagStudio";

export const metadata: Metadata = {
  title: "RAG Studio",
  description:
    "Chunk documents, retrieve passages with BM25 and TF-IDF, and extract a cited answer whose ids are validated against the retrieved chunks.",
};

export default function RagStudioPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Retrieval-augmented generation"
        title="RAG Studio"
        description="A measurable retrieval pipeline before any generation: chunk, index, score, then extract. Every citation is checked against the passages that were actually retrieved."
        status="experimental"
        priority="P1"
        runMode="hybrid"
      />
      <RagStudio />
      <NextModule href="/architecture" label="Architecture &amp; decisions" />
    </>
  );
}
