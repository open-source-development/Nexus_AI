import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { GeminiLab } from "@/features/gemini-lab/GeminiLab";

export const metadata: Metadata = {
  title: "Gemini Lab",
  description:
    "Optional server-side generation with allowlisted tasks, schema validation, quotas and a labelled deterministic fallback.",
};

export default function GeminiLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Optional generative layer"
        title="Gemini Lab"
        description="A thin, auditable boundary in front of a generative provider. The client can only choose a task and supply bounded fields; the server owns the key, the prompt, the limits and the failure behaviour."
        status="experimental"
        priority="P1"
        runMode="hybrid"
      />
      <GeminiLab />
      <NextModule href="/rag-studio" label="RAG Studio" />
    </>
  );
}
