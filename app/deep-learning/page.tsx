import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { DeepLearningLab } from "@/features/deep-learning/DeepLearningLab";

export const metadata: Metadata = {
  title: "Deep Learning Lab",
  description:
    "A from-scratch multilayer perceptron: forward propagation, backpropagation, SGD vs Adam, loss curves and a live decision boundary.",
};

export default function DeepLearningPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Neural networks"
        title="Deep Learning Lab"
        description="A small perceptron written from scratch — no framework, no GPU. Watch a decision boundary form while the cross-entropy loss falls, then inspect every activation on the forward pass."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <DeepLearningLab />
      <NextModule href="/transformer-lab" label="Transformer Lab" />
    </>
  );
}
