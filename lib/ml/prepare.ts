import type { ParsedCsv } from "@/lib/data/csv";
import { inferType, isMissing, toNumber } from "@/lib/data/profile";

export type TaskKind = "regression" | "classification";

export type PreparedDataset = {
  featureNames: string[];
  X: number[][];
  y: number[];
  /** Class labels by integer index (classification only). */
  labels: string[];
  rowCount: number;
  droppedRows: number;
};

export type PrepareResult =
  | { ok: true; data: PreparedDataset }
  | { ok: false; error: string };

export function numericFeatureCandidates(parsed: ParsedCsv): string[] {
  return parsed.headers.filter((_, index) => inferType(parsed.rows.map((row) => row[index] ?? "")) === "number");
}

export function targetCandidates(parsed: ParsedCsv, task: TaskKind): string[] {
  return parsed.headers.filter((_, index) => {
    const values = parsed.rows.map((row) => row[index] ?? "");
    const type = inferType(values);
    if (task === "regression") return type === "number";
    const distinct = new Set(values.filter((v) => !isMissing(v)));
    return distinct.size >= 2 && distinct.size <= 10;
  });
}

export function prepareDataset(
  parsed: ParsedCsv,
  options: { features: string[]; target: string; task: TaskKind },
): PrepareResult {
  const { features, target, task } = options;

  if (features.length === 0) return { ok: false, error: "Select at least one numeric feature." };
  if (!parsed.headers.includes(target)) return { ok: false, error: "Choose a valid target column." };
  if (features.includes(target)) {
    return { ok: false, error: "The target column cannot also be a feature — that leaks the label." };
  }

  const featureIndexes = features.map((name) => parsed.headers.indexOf(name));
  const targetIndex = parsed.headers.indexOf(target);

  const X: number[][] = [];
  const y: number[] = [];
  const rawTargets: string[] = [];
  let dropped = 0;

  for (const row of parsed.rows) {
    const values = featureIndexes.map((index) => toNumber(row[index] ?? ""));
    const rawTarget = (row[targetIndex] ?? "").trim();

    if (values.some((v) => v === null) || isMissing(rawTarget)) {
      dropped += 1;
      continue;
    }

    if (task === "regression") {
      const label = Number(rawTarget.replace(/,/g, ""));
      if (!Number.isFinite(label)) {
        dropped += 1;
        continue;
      }
      X.push(values as number[]);
      y.push(label);
    } else {
      X.push(values as number[]);
      y.push(0);
      rawTargets.push(rawTarget);
    }
  }

  if (X.length < 8) {
    return { ok: false, error: "Not enough complete rows after cleaning (need at least 8)." };
  }

  const labels = task === "classification" ? [...new Set(rawTargets)].sort((a, b) => a.localeCompare(b)) : [];

  if (task === "classification" && labels.length < 2) {
    return { ok: false, error: "The target has fewer than two classes." };
  }

  if (task === "classification") {
    const lookup = new Map(labels.map((label, index) => [label, index]));
    for (let i = 0; i < rawTargets.length; i++) y[i] = lookup.get(rawTargets[i]) ?? 0;
  }

  return {
    ok: true,
    data: {
      featureNames: features,
      X,
      y,
      labels,
      rowCount: parsed.rows.length,
      droppedRows: dropped,
    },
  };
}
