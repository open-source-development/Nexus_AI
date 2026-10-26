import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { TransformerLab } from "@/features/transformer-lab/TransformerLab";

export const metadata: Metadata = {
  title: "Transformer Lab",
  description:
    "Inspect token IDs, embeddings, sinusoidal positional encodings, Q/K/V projections, causal masks and multi-head attention heatmaps.",
};

export default function TransformerLabPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P1 · Attention internals"
        title="Transformer Lab"
        description="A decoder-style attention block you can take apart: tokenise a sentence, inspect Q/K/V projections, switch heads and toggle the causal mask. The projections are seeded, not trained — and labelled as such."
        status="live"
        priority="P1"
        runMode="browser"
      />
      <TransformerLab />
      <NextModule href="/gemini-lab" label="Gemini Lab" />
    </>
  );
}
