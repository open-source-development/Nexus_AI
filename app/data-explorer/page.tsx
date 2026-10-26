import type { Metadata } from "next";
import { ModuleHeader, NextModule } from "@/components/shared/ModuleHeader";
import { DataExplorer } from "@/features/data-explorer/DataExplorer";

export const metadata: Metadata = {
  title: "Data Explorer",
  description:
    "Parse a CSV in the browser, infer column types, inspect missing values, compute descriptive statistics and plot distributions.",
};

export default function DataExplorerPage() {
  return (
    <>
      <ModuleHeader
        eyebrow="P0 · Tabular analysis"
        title="Data Explorer"
        description="A dependency-free CSV parser with schema inference, descriptive statistics and honest missing-value reporting. Files never leave your browser."
        status="live"
        priority="P0"
        runMode="browser"
      />
      <DataExplorer />
      <NextModule href="/ml-studio" label="ML Model Studio" />
    </>
  );
}
