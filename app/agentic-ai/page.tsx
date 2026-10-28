import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { AgentLab } from "@/features/labs/AgentLab";

export const metadata: Metadata = {
  title: "Agentic AI",
  description: "Planner-executor loops with observable traces.",
};

export default function AgenticAIPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="Agentic AI"
        description="Give the agent an instruction and watch it plan, choose a tool, observe the result and answer. Every step is recorded in the trace."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <AgentLab mode="agentic" />
    </>
  );
}
