export function mean(values: readonly number[]): number {
  if (values.length === 0) return NaN;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function mae(yTrue: readonly number[], yPred: readonly number[]): number {
  return mean(yTrue.map((y, i) => Math.abs(y - yPred[i])));
}

export function mse(yTrue: readonly number[], yPred: readonly number[]): number {
  return mean(yTrue.map((y, i) => (y - yPred[i]) ** 2));
}

export function rmse(yTrue: readonly number[], yPred: readonly number[]): number {
  return Math.sqrt(mse(yTrue, yPred));
}

/** Coefficient of determination. Returns 0 when the target has no variance. */
export function r2(yTrue: readonly number[], yPred: readonly number[]): number {
  const yMean = mean(yTrue);
  const ssTot = yTrue.reduce((sum, y) => sum + (y - yMean) ** 2, 0);
  if (ssTot === 0) return 0;
  const ssRes = yTrue.reduce((sum, y, i) => sum + (y - yPred[i]) ** 2, 0);
  return 1 - ssRes / ssTot;
}

export type RegressionMetrics = {
  mae: number;
  mse: number;
  rmse: number;
  r2: number;
  n: number;
};

export function regressionMetrics(yTrue: readonly number[], yPred: readonly number[]): RegressionMetrics {
  return {
    mae: mae(yTrue, yPred),
    mse: mse(yTrue, yPred),
    rmse: rmse(yTrue, yPred),
    r2: r2(yTrue, yPred),
    n: yTrue.length,
  };
}

export type PerClassMetrics = {
  label: string;
  support: number;
  precision: number;
  recall: number;
  f1: number;
};

export type ConfusionMatrix = {
  labels: string[];
  matrix: number[][];
  accuracy: number;
  macroPrecision: number;
  macroRecall: number;
  macroF1: number;
  perClass: PerClassMetrics[];
  n: number;
};

export function confusionMatrix(
  yTrue: readonly number[],
  yPred: readonly number[],
  labels: readonly string[],
): ConfusionMatrix {
  const k = labels.length;
  const matrix = Array.from({ length: k }, () => new Array<number>(k).fill(0));

  for (let i = 0; i < yTrue.length; i++) {
    const actual = yTrue[i];
    const predicted = yPred[i];
    if (actual >= 0 && actual < k && predicted >= 0 && predicted < k) {
      matrix[actual][predicted] += 1;
    }
  }

  const perClass: PerClassMetrics[] = labels.map((label, c) => {
    const tp = matrix[c][c];
    const fn = matrix[c].reduce((sum, v, i) => (i === c ? sum : sum + v), 0);
    const fp = matrix.reduce((sum, row, i) => (i === c ? sum : sum + row[c]), 0);
    const support = matrix[c].reduce((a, b) => a + b, 0);
    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
    return { label, support, precision, recall, f1 };
  });

  const correct = matrix.reduce((sum, row, i) => sum + row[i], 0);

  return {
    labels: labels.slice(),
    matrix,
    accuracy: yTrue.length ? correct / yTrue.length : 0,
    macroPrecision: mean(perClass.map((c) => c.precision)),
    macroRecall: mean(perClass.map((c) => c.recall)),
    macroF1: mean(perClass.map((c) => c.f1)),
    perClass,
    n: yTrue.length,
  };
}

/** Binary threshold analysis used by the logistic-regression view. */
export function thresholdMetrics(
  probabilities: readonly number[],
  yTrue: readonly number[],
  threshold: number,
): { predicted: number[]; tp: number; fp: number; tn: number; fn: number; precision: number; recall: number; f1: number; accuracy: number } {
  let tp = 0;
  let fp = 0;
  let tn = 0;
  let fn = 0;
  const predicted: number[] = [];

  probabilities.forEach((probability, i) => {
    const prediction = probability >= threshold ? 1 : 0;
    predicted.push(prediction);
    const actual = yTrue[i];
    if (prediction === 1 && actual === 1) tp += 1;
    else if (prediction === 1 && actual === 0) fp += 1;
    else if (prediction === 0 && actual === 0) tn += 1;
    else fn += 1;
  });

  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const accuracy = probabilities.length ? (tp + tn) / probabilities.length : 0;

  return { predicted, tp, fp, tn, fn, precision, recall, f1, accuracy };
}

export function standardDeviation(values: readonly number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (values.length - 1));
}
