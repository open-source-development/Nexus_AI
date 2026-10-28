import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { LangGraphLab } from "@/features/labs/LangGraphLab";

export const metadata: Metadata = {
  title: "LangGraph Lab",
  description: "Stateful graphs for multi-step workflows.",
};

export default function LangGraphLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="LangGraph Lab"
        description="Run a stateful graph with classify, retrieve, generate and fallback nodes. Follow the shared state after every transition."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <LangGraphLab />
    </>
  );
}
