import { kFoldAssignments } from "./split";
import { trainLinearRegression, predictLinear } from "./linear";
import { trainLogisticRegression, predictProbabilities } from "./logistic";
import { trainKnn, predictKnn } from "./knn";
import { regressionMetrics, mean, standardDeviation } from "./metrics";

export type CvSummary = {
  metric: string;
  scores: number[];
  mean: number;
  std: number;
  folds: number;
};

export function crossValidateRegression(
  X: number[][],
  y: number[],
  folds: number,
  seed: number,
): CvSummary {
  const assignment = kFoldAssignments(X.length, folds, seed);
  const scores: number[] = [];
  let actualFolds = 0;

  for (let fold = 0; fold < folds; fold++) {
    const trainIdx = assignment.map((f, i) => (f === fold ? -1 : i)).filter((i) => i >= 0);
    const testIdx = assignment.map((f, i) => (f === fold ? i : -1)).filter((i) => i >= 0);
    if (trainIdx.length < 4 || testIdx.length === 0) continue;

    const model = trainLinearRegression(
      trainIdx.map((i) => X[i]),
      trainIdx.map((i) => y[i]),
      [],
      { epochs: 250, learningRate: 0.05 },
    ).model;

    const predicted = predictLinear(model, testIdx.map((i) => X[i]));
    scores.push(regressionMetrics(testIdx.map((i) => y[i]), predicted).r2);
    actualFolds += 1;
  }

  return {
    metric: "R²",
    scores,
    mean: mean(scores),
    std: standardDeviation(scores),
    folds: actualFolds,
  };
}

export function crossValidateClassification(
  X: number[][],
  y: number[],
  folds: number,
  seed: number,
  algorithm: "logistic" | "knn",
  k: number,
): CvSummary {
  const assignment = kFoldAssignments(X.length, folds, seed);
  const scores: number[] = [];
  let actualFolds = 0;

  for (let fold = 0; fold < folds; fold++) {
    const trainIdx = assignment.map((f, i) => (f === fold ? -1 : i)).filter((i) => i >= 0);
    const testIdx = assignment.map((f, i) => (f === fold ? i : -1)).filter((i) => i >= 0);
    if (trainIdx.length < 4 || testIdx.length === 0) continue;

    const XTrain = trainIdx.map((i) => X[i]);
    const yTrain = trainIdx.map((i) => y[i]);
    const XTest = testIdx.map((i) => X[i]);
    const yTest = testIdx.map((i) => y[i]);

    let predicted: number[];
    if (algorithm === "logistic") {
      const model = trainLogisticRegression(XTrain, yTrain, [], {
        epochs: 350,
        learningRate: 0.1,
      }).model;
      predicted = predictProbabilities(model, XTest).map((p) => (p >= 0.5 ? 1 : 0));
    } else {
      const model = trainKnn(XTrain, yTrain, k);
      predicted = predictKnn(model, XTest);
    }

    const correct = predicted.reduce((sum, p, i) => sum + (p === yTest[i] ? 1 : 0), 0);
    scores.push(correct / predicted.length);
    actualFolds += 1;
  }

  return {
    metric: "accuracy",
    scores,
    mean: mean(scores),
    std: standardDeviation(scores),
    folds: actualFolds,
  };
}
