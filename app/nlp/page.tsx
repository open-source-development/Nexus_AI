import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { NlpPlayground } from "@/features/nlp/NlpPlayground";

export const metadata: Metadata = {
  title: "NLP Playground",
  description:
    "Unicode-aware tokenization, stop words, n-grams, bag-of-words, TF-IDF and cosine similarity computed in the browser.",
};

export default function NlpPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P0 · Text analytics"
        title="NLP Playground"
        description="A transparent text pipeline: you can see every token, count and weight that produces the final similarity score. No black boxes and no network calls."
        status="live"
        priority="P0"
        runMode="browser"
      />
      <NlpPlayground />
      <NextModule href="/data-explorer" label="Data Explorer" />
    </>
  );
}
