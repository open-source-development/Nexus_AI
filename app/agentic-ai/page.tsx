import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "Agentic AI",
  description: "Planner-executor loops with observable traces.",
};

export default function AgenticAIPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Experimental"
        title="Agentic AI"
        description="Planner-executor loops, tool use, memory and reflection. Deterministic agent scaffolding with observable traces."
        status="experimental"
        priority="P1"
        runMode="hybrid"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">Agentic AI provides a deterministic scaffold for agents: planning, tool calling, memory, and reflection with full traces.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Planner-executor loop</li>
            <li>Tool registry and sandbox</li>
            <li>Memory and context window</li>
            <li>Reflection and self-correction</li>
          </ul>
        </div>
      </div>
    </>
  );
}
