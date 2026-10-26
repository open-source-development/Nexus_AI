import { describe, expect, it } from "@jest/globals";
import { forward, initNetwork, predictProbability, trainMlp } from "@/lib/nn/mlp";
import { makeCircles, makeMoons } from "@/lib/nn/datasets";
import { positionalEncoding, runAttention, softmax, tokenizeForTransformer } from "@/lib/attention/transformer";

describe("softmax", () => {
  it("is a probability distribution", () => {
    const result = softmax([1, 2, 3]);
    expect(result.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
    expect(result.every((value) => value > 0)).toBe(true);
  });

  it("handles negative infinity without NaN", () => {
    const result = softmax([0, -Infinity]);
    expect(result[0]).toBe(1);
    expect(result[1]).toBe(0);
  });
});

describe("tokenisation for attention", () => {
  it("keeps punctuation as its own token and lowercases", () => {
    expect(tokenizeForTransformer("The cat, sat.").tokens).toEqual(["the", "cat", ",", "sat", "."]);
  });

  it("truncates to the maximum length", () => {
    const { tokens, truncated } = tokenizeForTransformer("a b c d e", 3);
    expect(tokens).toHaveLength(3);
    expect(truncated).toBe(true);
  });
});

describe("positional encoding", () => {
  it("gives every position a distinct signature", () => {
    const pe = positionalEncoding(4, 8);
    expect(pe).toHaveLength(4);
    expect(pe[0]).not.toEqual(pe[1]);
    expect(pe[0][0]).toBeCloseTo(0, 10);
    expect(pe[0][1]).toBeCloseTo(1, 10);
  });
});

describe("multi-head attention", () => {
  const tokens = "the cat sat on the mat";
  const result = runAttention(tokens, { dim: 16, heads: 4, seed: 5, causal: true });

  it("produces one weight matrix per head", () => {
    expect(result.weights).toHaveLength(4);
    expect(result.weights[0]).toHaveLength(6);
    expect(result.weights[0][0]).toHaveLength(6);
  });

  it("normalises each visible row to one", () => {
    for (const row of result.weights[0]) {
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
    }
  });

  it("masks future positions in the causal setting", () => {
    // Row 0 may only see position 0.
    expect(result.weights[0][0][1]).toBe(0);
    expect(result.weights[0][0][0]).toBe(1);
    // Row 2 may see 0..2 only.
    expect(result.weights[0][2][3]).toBe(0);
  });

  it("is deterministic for a seed", () => {
    const again = runAttention(tokens, { dim: 16, heads: 4, seed: 5, causal: true });
    expect(again.weights).toEqual(result.weights);
  });

  it("changes when the seed changes", () => {
    const other = runAttention(tokens, { dim: 16, heads: 4, seed: 6, causal: true });
    expect(other.weights).not.toEqual(result.weights);
  });

  it("keeps the output width equal to the model width", () => {
    expect(result.output).toHaveLength(6);
    expect(result.output[0]).toHaveLength(16);
  });
});

describe("MLP", () => {
  it("initialises the documented number of parameters", () => {
    const network = initNetwork([2, 3, 1], "relu", 1);
    expect(network.weights).toHaveLength(2);
    expect(network.weights[0]).toHaveLength(3);
    expect(network.weights[0][0]).toHaveLength(2);
  });

  it("keeps forward activations bounded", () => {
    const network = initNetwork([2, 4, 1], "tanh", 2);
    const pass = forward(network, [0.5, -0.5]);
    expect(pass.activations).toHaveLength(3);
    expect(pass.activations[2][0]).toBeGreaterThanOrEqual(0);
    expect(pass.activations[2][0]).toBeLessThanOrEqual(1);
  });

  it("learns a separable problem above 90% accuracy", () => {
    const points = makeCircles(120, 0.05, 3);
    const X = points.map((point) => [point.x1, point.x2]);
    const y = points.map((point) => point.label);

    const result = trainMlp(X, y, {
      hidden: [8, 8],
      activation: "relu",
      learningRate: 0.05,
      epochs: 400,
      optimizer: "adam",
      seed: 4,
    });

    expect(result.history.length).toBeGreaterThan(0);
    expect(result.history[result.history.length - 1].loss).toBeLessThan(result.history[0].loss);
    expect(result.accuracy).toBeGreaterThan(0.9);
    expect(result.parameters).toBe((2 * 8 + 8) + (8 * 8 + 8) + (8 * 1 + 1));
  });

  it("reduces loss on the moons dataset", () => {
    const points = makeMoons(120, 0.15, 9);
    const X = points.map((point) => [point.x1, point.x2]);
    const y = points.map((point) => point.label);

    const result = trainMlp(X, y, {
      hidden: [8],
      activation: "tanh",
      learningRate: 0.05,
      epochs: 300,
      optimizer: "adam",
      seed: 9,
    });

    expect(result.accuracy).toBeGreaterThan(0.8);
    // Prediction stays a probability.
    const probability = predictProbability(result.network, [0, 0]);
    expect(probability).toBeGreaterThanOrEqual(0);
    expect(probability).toBeLessThanOrEqual(1);
  });
});
