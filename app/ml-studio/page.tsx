import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { MlStudio } from "@/features/ml-studio/MlStudio";

export const metadata: Metadata = {
  title: "ML Model Studio",
  description:
    "Leakage-safe regression and classification experiments with seeded splits, feature scaling and cross-validated metrics.",
};

export default function MlStudioPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Classical machine learning"
        title="ML Model Studio"
        description="Train a model on a real parsed dataset, inspect a held-out score and move the decision threshold to see the precision/recall trade-off. The scaler is fitted on training rows only."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <MlStudio />
      <NextModule href="/deep-learning" label="Deep Learning Lab" />
    </>
  );
}
