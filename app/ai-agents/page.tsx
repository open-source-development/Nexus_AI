import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { AgentLab } from "@/features/labs/AgentLab";

export const metadata: Metadata = {
  title: "AI Agents",
  description: "Tool-using agents with observable traces.",
};

export default function AiAgentsPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="AI Agents"
        description="A tool-calling agent with a calculator, a knowledge lookup and a summariser. Run a task and inspect the tool selection and observation."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <AgentLab mode="agents" />
    </>
  );
}
