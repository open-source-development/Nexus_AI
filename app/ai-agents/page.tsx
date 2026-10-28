import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "AI Agents",
  description: "Tool-using agents with observable traces.",
};

export default function AiAgentsPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Experimental"
        title="AI Agents"
        description="Tool-using agents with observable traces. Build agents that plan, call tools, remember context and report every step."
        status="experimental"
        priority="P1"
        runMode="hybrid"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">AI Agents is an experimental module. It explores tool calling, planning and traceability with deterministic providers by default.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Tool registry</li>
            <li>Plan and execute</li>
            <li>Observation and reflection</li>
            <li>Trace viewer</li>
          </ul>
        </div>
      </div>
    </>
  );
}
