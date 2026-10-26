import { fitScaler, transform, type Scaler } from "./scaler";

export type KnnModel = {
  X: number[][];
  y: number[];
  k: number;
  scaler: Scaler;
  featureNames: string[];
};

export function trainKnn(
  X: readonly number[][],
  y: readonly number[],
  k: number,
  featureNames: string[] = [],
): KnnModel {
  const scaler = fitScaler(X);
  return {
    X: transform(X, scaler),
    y: y.slice(),
    k: Math.max(1, Math.min(k, X.length)),
    scaler,
    featureNames,
  };
}

/** Euclidean k-NN with majority vote; ties resolve to the smallest label. */
export function predictKnn(model: KnnModel, X: readonly number[][]): number[] {
  const Xs = transform(X, model.scaler);

  return Xs.map((row) => {
    const distances = model.X.map((trainRow, index) => {
      let sum = 0;
      for (let j = 0; j < row.length; j++) sum += (row[j] - trainRow[j]) ** 2;
      return { distance: sum, label: model.y[index] };
    });

    distances.sort((a, b) => a.distance - b.distance);

    const votes = new Map<number, number>();
    for (const neighbour of distances.slice(0, model.k)) {
      votes.set(neighbour.label, (votes.get(neighbour.label) ?? 0) + 1);
    }

    let bestLabel = -1;
    let bestVotes = -1;
    for (const [label, count] of votes) {
      if (count > bestVotes || (count === bestVotes && label < bestLabel)) {
        bestLabel = label;
        bestVotes = count;
      }
    }
    return bestLabel;
  });
}
