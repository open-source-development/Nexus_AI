import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { LangChainLab } from "@/features/labs/LangChainLab";

export const metadata: Metadata = {
  title: "LangChain Lab",
  description: "Chains, retrievers, prompts and memory abstractions.",
};

export default function LangChainLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="LangChain Lab"
        description="Edit a prompt template, run a BM25 retriever over a small corpus and inspect the retrieved context, final prompt and output."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <LangChainLab />
    </>
  );
}
