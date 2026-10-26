import { describe, expect, it } from "@jest/globals";
import { confusionMatrix, regressionMetrics, thresholdMetrics } from "@/lib/ml/metrics";
import { trainTestSplit, stratifiedSplit, kFoldAssignments } from "@/lib/ml/split";
import { trainLinearRegression, predictLinear } from "@/lib/ml/linear";
import { trainLogisticRegression, predictProbabilities } from "@/lib/ml/logistic";
import { trainKnn, predictKnn } from "@/lib/ml/knn";

describe("regression metrics", () => {
  it("matches a perfect prediction", () => {
    const metrics = regressionMetrics([1, 2, 3, 4], [1, 2, 3, 4]);
    expect(metrics.mae).toBe(0);
    expect(metrics.rmse).toBe(0);
    expect(metrics.r2).toBe(1);
  });

  it("computes a known r²", () => {
    // Prediction = mean gives r² = 0.
    const metrics = regressionMetrics([1, 2, 3], [2, 2, 2]);
    expect(metrics.r2).toBeCloseTo(0, 10);
  });
});

describe("classification metrics", () => {
  it("builds a confusion matrix with per-class scores", () => {
    const cm = confusionMatrix([0, 0, 1, 1], [0, 1, 1, 1], ["neg", "pos"]);
    expect(cm.matrix).toEqual([
      [1, 1],
      [0, 2],
    ]);
    expect(cm.accuracy).toBe(0.75);
    expect(cm.labels).toEqual(["neg", "pos"]);
    const pos = cm.perClass.find((entry) => entry.label === "pos")!;
    expect(pos.precision).toBeCloseTo(2 / 3, 5);
    expect(pos.recall).toBe(1);
  });

  it("moves precision and recall with the threshold", () => {
    const probabilities = [0.9, 0.8, 0.4, 0.3];
    const truth = [1, 0, 1, 0];
    const low = thresholdMetrics(probabilities, truth, 0.5);
    expect(low.predicted).toEqual([1, 1, 0, 0]);
    expect(low.precision).toBe(0.5);
    expect(low.recall).toBe(0.5);

    const high = thresholdMetrics(probabilities, truth, 0.85);
    expect(high.predicted).toEqual([1, 0, 0, 0]);
    expect(high.precision).toBe(1);
    expect(high.recall).toBe(0.5);
  });
});

describe("splits", () => {
  const items = Array.from({ length: 50 }, (_, index) => index);

  it("is deterministic for a given seed", () => {
    const a = trainTestSplit(items, 0.2, 42);
    const b = trainTestSplit(items, 0.2, 42);
    expect(a.test).toEqual(b.test);
    expect(a.train.length + a.test.length).toBe(50);
  });

  it("produces a different split for a different seed", () => {
    const a = trainTestSplit(items, 0.2, 1);
    const b = trainTestSplit(items, 0.2, 2);
    expect(a.test).not.toEqual(b.test);
  });

  it("keeps class proportions roughly stable when stratifying", () => {
    const labelled = Array.from({ length: 100 }, (_, index) => ({ label: index % 2 }));
    const split = stratifiedSplit(labelled, (item) => item.label, 0.25, 7);
    const positives = split.test.filter((item) => item.label === 1).length;
    expect(positives).toBeGreaterThanOrEqual(8);
    expect(positives).toBeLessThanOrEqual(17);
  });

  it("assigns every index to exactly one fold", () => {
    const assignment = kFoldAssignments(20, 5, 3);
    expect(assignment).toHaveLength(20);
    expect(new Set(assignment).size).toBe(5);
  });
});

describe("learning algorithms", () => {
  // y = 3 * x + 2 exactly.
  const X = Array.from({ length: 40 }, (_, i) => [i / 10]);
  const y = X.map(([x]) => 3 * x + 2);

  it("recovers a linear relationship", () => {
    const { model } = trainLinearRegression(X, y, ["x"], { epochs: 800, learningRate: 0.1 });
    const predictions = predictLinear(model, [[5], [10]]);
    expect(predictions[0]).toBeCloseTo(17, 0);
    expect(predictions[1]).toBeCloseTo(32, 0);
  });

  it("separates two well-defined clusters with logistic regression", () => {
    const features = [
      ...Array.from({ length: 20 }, () => [0.1, 0.2]),
      ...Array.from({ length: 20 }, () => [3.1, 2.9]),
    ];
    const labels = [...new Array(20).fill(0), ...new Array(20).fill(1)];

    const { model, lossHistory } = trainLogisticRegression(features, labels, ["a", "b"], {
      epochs: 500,
      learningRate: 0.2,
    });

    expect(lossHistory[lossHistory.length - 1]).toBeLessThan(lossHistory[0]);
    const probabilities = predictProbabilities(model, [[0.2, 0.1], [3.0, 3.0]]);
    expect(probabilities[0]).toBeLessThan(0.5);
    expect(probabilities[1]).toBeGreaterThan(0.5);
  });

  it("classifies with k-nearest neighbours", () => {
    const features = [
      [0, 0],
      [0.1, 0.1],
      [5, 5],
      [5.1, 4.9],
    ];
    const labels = [0, 0, 1, 1];
    const model = trainKnn(features, labels, 1);
    expect(predictKnn(model, [[0.05, 0.02], [4.95, 5.02]])).toEqual([0, 1]);
  });
});
