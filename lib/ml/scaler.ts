/**
 * Feature scaling fitted on training data only.
 *
 * This is a deliberate leakage guard: the test split must never influence the
 * mean or standard deviation used to transform features.
 */
export type Scaler = {
  means: number[];
  stds: number[];
};

export function fitScaler(X: readonly number[][]): Scaler {
  if (X.length === 0) return { means: [], stds: [] };
  const width = X[0].length;
  const means = new Array<number>(width).fill(0);
  const stds = new Array<number>(width).fill(0);

  for (const row of X) {
    for (let j = 0; j < width; j++) means[j] += row[j];
  }
  for (let j = 0; j < width; j++) means[j] /= X.length;

  for (const row of X) {
    for (let j = 0; j < width; j++) stds[j] += (row[j] - means[j]) ** 2;
  }
  for (let j = 0; j < width; j++) {
    const variance = X.length > 1 ? stds[j] / (X.length - 1) : 0;
    stds[j] = Math.sqrt(variance) || 1;
  }

  return { means, stds };
}

export function transform(X: readonly number[][], scaler: Scaler): number[][] {
  return X.map((row) =>
    row.map((value, j) => {
      const mean = scaler.means[j] ?? 0;
      const std = scaler.stds[j] || 1;
      return (value - mean) / std;
    }),
  );
}
