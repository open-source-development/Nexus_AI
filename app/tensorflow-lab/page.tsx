import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";

export const metadata: Metadata = {
  title: "TensorFlow Lab",
  description: "Tensor operations and autograd basics.",
};

export default function TensorFlowLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P2 · Planned"
        title="TensorFlow Lab"
        description="Tensor operations, autograd basics, computational graphs and GPU-style parallelism concepts in pure TypeScript."
        status="planned"
        priority="P2"
        runMode="browser"
      />
      <div className="shell py-10">
        <div className="panel p-6">
          <p className="muted">TensorFlow Lab is planned. Educational implementations of tensors, ops, gradients and graphs.</p>
          <ul className="mt-4 list-disc pl-5 text-sm text-slate-300 space-y-1">
            <li>Tensor creation and broadcasting</li>
            <li>Ops: matmul, conv, softmax</li>
            <li>Autograd and gradient tape</li>
            <li>Computational graph visualization</li>
          </ul>
        </div>
      </div>
    </>
  );
}
