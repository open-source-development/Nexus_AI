import { fitScaler, transform, type Scaler } from "./scaler";

export type LogisticModel = {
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
  l2?: number;
};

function sigmoid(z: number): number {
  if (z >= 0) {
    const ez = Math.exp(-z);
    return 1 / (1 + ez);
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/**
 * Binary logistic regression trained with full-batch gradient descent on
 * binary cross-entropy. `y` must contain 0 or 1.
 */
export function trainLogisticRegression(
  X: readonly number[][],
  y: readonly number[],
  featureNames: string[] = [],
  options: TrainOptions = {},
): { model: LogisticModel; lossHistory: number[] } {
  const epochs = options.epochs ?? 500;
  const learningRate = options.learningRate ?? 0.1;
  const l2 = options.l2 ?? 0;

  const scaler = fitScaler(X);
  const Xs = transform(X, scaler);

  const width = Xs[0]?.length ?? 0;
  const weights = new Array<number>(width).fill(0);
  let bias = 0;

  const lossHistory: number[] = [];
  const n = Xs.length || 1;

  for (let epoch = 0; epoch < epochs; epoch++) {
    const gradW = new Array<number>(width).fill(0);
    let gradB = 0;

    for (let i = 0; i < Xs.length; i++) {
      let z = bias;
      for (let j = 0; j < width; j++) z += weights[j] * Xs[i][j];
      const error = sigmoid(z) - y[i];
      for (let j = 0; j < width; j++) gradW[j] += (error * Xs[i][j]) / n;
      gradB += error / n;
    }

    for (let j = 0; j < width; j++) {
      weights[j] -= learningRate * (gradW[j] + l2 * weights[j]);
    }
    bias -= learningRate * gradB;

    if (epoch % Math.max(1, Math.floor(epochs / 120)) === 0 || epoch === epochs - 1) {
      let loss = 0;
      for (let i = 0; i < Xs.length; i++) {
        let z = bias;
        for (let j = 0; j < width; j++) z += weights[j] * Xs[i][j];
        const p = Math.min(1 - 1e-12, Math.max(1e-12, sigmoid(z)));
        loss += -(y[i] * Math.log(p) + (1 - y[i]) * Math.log(1 - p));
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

export function predictProbabilities(model: LogisticModel, X: readonly number[][]): number[] {
  const Xs = transform(X, model.scaler);
  return Xs.map((row) => sigmoid(row.reduce((sum, value, j) => sum + value * model.weights[j], model.bias)));
}

export function predictClasses(
  model: LogisticModel,
  X: readonly number[][],
  threshold = 0.5,
): number[] {
  return predictProbabilities(model, X).map((p) => (p >= threshold ? 1 : 0));
}

/** Lift-style coefficient table using the original feature scale. */
export function explainLogistic(model: LogisticModel): Array<{ feature: string; coefficient: number; oddsRatio: number }> {
  return model.weights.map((weight, j) => {
    const coefficient = weight / (model.scaler.stds[j] || 1);
    return {
      feature: model.featureNames[j] ?? `x${j + 1}`,
      coefficient,
      oddsRatio: Math.exp(coefficient),
    };
  });
}
