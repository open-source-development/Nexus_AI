import { fitScaler, transform, type Scaler } from "./scaler";

export type LinearRegressionModel = {
  weights: number[];
  bias: number;
  scaler: Scaler;
  featureNames: string[];
  epochs: number;
  finalLoss: number;
};

export type TrainOptions = {
  epochs?: number;
  learningRate?: number;
};

/**
 * Full-batch gradient descent on mean squared error.
 * Features are standardised first so one learning rate works for every column.
 */
export function trainLinearRegression(
  X: readonly number[][],
  y: readonly number[],
  featureNames: string[] = [],
  options: TrainOptions = {},
): { model: LinearRegressionModel; lossHistory: number[] } {
  const epochs = options.epochs ?? 400;
  const learningRate = options.learningRate ?? 0.05;

  const scaler = fitScaler(X);
  const Xs = transform(X, scaler);

  const width = Xs[0]?.length ?? 0;
  const weights = new Array<number>(width).fill(0);
  let bias = y.length ? y.reduce((a, b) => a + b, 0) / y.length : 0;

  const lossHistory: number[] = [];
  const n = Xs.length || 1;

  for (let epoch = 0; epoch < epochs; epoch++) {
    const gradW = new Array<number>(width).fill(0);
    let gradB = 0;

    for (let i = 0; i < Xs.length; i++) {
      let prediction = bias;
      for (let j = 0; j < width; j++) prediction += weights[j] * Xs[i][j];
      const error = prediction - y[i];
      for (let j = 0; j < width; j++) gradW[j] += (2 * error * Xs[i][j]) / n;
      gradB += (2 * error) / n;
    }

    for (let j = 0; j < width; j++) weights[j] -= learningRate * gradW[j];
    bias -= learningRate * gradB;

    if (epoch % Math.max(1, Math.floor(epochs / 120)) === 0 || epoch === epochs - 1) {
      let loss = 0;
      for (let i = 0; i < Xs.length; i++) {
        let prediction = bias;
        for (let j = 0; j < width; j++) prediction += weights[j] * Xs[i][j];
        loss += (prediction - y[i]) ** 2;
      }
      lossHistory.push(n ? loss / n : 0);
    }
  }

  return {
    model: {
      weights,
      bias,
      scaler,
      featureNames,
      epochs,
      finalLoss: lossHistory[lossHistory.length - 1] ?? 0,
    },
    lossHistory,
  };
}

export function predictLinear(model: LinearRegressionModel, X: readonly number[][]): number[] {
  const Xs = transform(X, model.scaler);
  return Xs.map((row) => row.reduce((sum, value, j) => sum + value * model.weights[j], model.bias));
}

/** Human-readable coefficients back on the original feature scale. */
export function explainLinear(model: LinearRegressionModel): Array<{ feature: string; coefficient: number }> {
  return model.weights.map((weight, j) => ({
    feature: model.featureNames[j] ?? `x${j + 1}`,
    coefficient: weight / (model.scaler.stds[j] || 1),
  }));
}
