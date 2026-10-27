import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "LangGraph Lab",
  description: "Stateful graphs for multi-step workflows.",
};

export default function LangGraphLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P2 · Planned"
        title="LangGraph Lab"
        description="Stateful graphs for multi-step workflows, conditional edges and human-in-the-loop checkpoints."
        status="planned"
        priority="P2"
        runMode="browser"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">LangGraph Lab is planned. Visualize and execute stateful graphs with nodes, edges and checkpoints.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Nodes and edges</li>
            <li>Conditional routing</li>
            <li>State management</li>
            <li>Human-in-the-loop</li>
          </ul>
        </div>
      </div>
    </>
  );
}
