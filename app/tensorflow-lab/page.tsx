import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { TensorFlowLab } from "@/features/labs/TensorFlowLab";

export const metadata: Metadata = {
  title: "TensorFlow Lab",
  description: "Tensor operations and autograd basics.",
};

export default function TensorFlowLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="TensorFlow Lab"
        description="Edit tensors and run elementwise addition, matrix multiplication, ReLU, row-wise softmax and gradients. Shapes and results update as you type."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <TensorFlowLab />
    </>
  );
}
