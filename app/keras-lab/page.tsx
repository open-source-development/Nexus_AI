import type { Metadata } from "next";
import { ModuleHeader } from "@/components/shared/ModuleHeader";
import { KerasLab } from "@/features/labs/KerasLab";

export const metadata: Metadata = {
  title: "Keras Lab",
  description: "High-level neural network API for education and reproducibility.",
};

export default function KerasLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Live"
        title="Keras Lab"
        description="Configure a Dense network, compile it and fit it on a seeded two-moons dataset. Training, loss and accuracy are computed in your browser."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <KerasLab />
    </>
  );
}
