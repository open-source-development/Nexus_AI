import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "LangChain Lab",
  description: "Chains, retrievers, prompts and memory abstractions.",
};

export default function LangChainLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P2 · Planned"
        title="LangChain Lab"
        description="Chains, retrievers, prompts and memory abstractions. Educational implementations without external dependencies."
        status="planned"
        priority="P2"
        runMode="browser"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">LangChain Lab is planned. Learn chains, prompts, retrievers and memory with deterministic examples.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Prompt templates</li>
            <li>Chains and routing</li>
            <li>Retrievers and vector stores</li>
            <li>Memory and context management</li>
          </ul>
        </div>
      </div>
    </>
  );
}
