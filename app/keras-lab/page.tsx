import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "Keras Lab",
  description: "High-level neural network API for education and reproducibility.",
};

export default function KerasLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P2 · Planned"
        title="Keras Lab"
        description="High-level neural network API with layers, models, callbacks and reproducibility controls. Deterministic implementations for education."
        status="planned"
        priority="P2"
        runMode="browser"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">Keras Lab is planned. This module will demonstrate layers, sequential and functional models, callbacks, and deterministic training with reproducible seeds.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Layers: Dense, Conv1D, LSTM, Dropout</li>
            <li>Models: Sequential, Functional</li>
            <li>Callbacks: EarlyStopping, ReduceLROnPlateau</li>
            <li>Metrics: Loss curves, accuracy</li>
          </ul>
        </div>
      </div>
    </>
  );
}
