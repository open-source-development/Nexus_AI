/**
 * A deliberately small multilayer perceptron implemented from scratch.
 *
 * Purpose: demonstrate forward propagation, backpropagation and optimiser
 * behaviour — not to compete with a framework. Weights are initialised from a
 * seeded RNG so every run is reproducible.
 */
import { mulberry32 } from "@/lib/utils/rng";

export type Activation = "relu" | "tanh";
export type OptimizerKind = "sgd" | "adam";

export type Network = {
  /** weights[layer][outputNeuron][inputNeuron] */
  weights: number[][][];
  /** biases[layer][outputNeuron] */
  biases: number[][];
  activation: Activation;
  sizes: number[];
};

export type MlpConfig = {
  hidden: number[];
  activation: Activation;
  learningRate: number;
  epochs: number;
  optimizer: OptimizerKind;
  seed: number;
};

export type ForwardPass = {
  activations: number[][];
  zs: number[][];
};

export type EpochRecord = { epoch: number; loss: number; accuracy: number };

export type TrainResult = {
  network: Network;
  history: EpochRecord[];
  accuracy: number;
  loss: number;
  parameters: number;
};

function activate(z: number, kind: Activation): number {
  return kind === "relu" ? Math.max(0, z) : Math.tanh(z);
}

function activateDerivative(z: number, kind: Activation): number {
  if (kind === "relu") return z > 0 ? 1 : 0;
  const t = Math.tanh(z);
  return 1 - t * t;
}

function sigmoid(z: number): number {
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function initNetwork(sizes: number[], activation: Activation, seed: number): Network {
  const rng = mulberry32(seed);
  const weights: number[][][] = [];
  const biases: number[][] = [];

  for (let layer = 1; layer < sizes.length; layer++) {
    const fanIn = sizes[layer - 1];
    const fanOut = sizes[layer];
    // He initialisation for ReLU, Xavier for tanh.
    const scale =
      activation === "relu" ? Math.sqrt(2 / fanIn) : Math.sqrt(1 / fanIn);

    const layerWeights: number[][] = [];
    for (let out = 0; out < fanOut; out++) {
      const row: number[] = [];
      for (let input = 0; input < fanIn; input++) {
        // Box–Muller-free approximation: sum of uniforms, centred.
        const gaussian = (rng() + rng() + rng() + rng() - 2) * 1.2;
        row.push(gaussian * scale);
      }
      layerWeights.push(row);
    }

    weights.push(layerWeights);
    biases.push(new Array<number>(fanOut).fill(0));
  }

  return { weights, biases, activation, sizes };
}

export function forward(network: Network, input: readonly number[]): ForwardPass {
  const activations: number[][] = [input.slice()];
  const zs: number[][] = [];

  let current = input.slice();
  for (let layer = 0; layer < network.weights.length; layer++) {
    const isOutput = layer === network.weights.length - 1;
    const z: number[] = [];
    const next: number[] = [];

    for (let out = 0; out < network.weights[layer].length; out++) {
      let sum = network.biases[layer][out];
      const row = network.weights[layer][out];
      for (let inputIndex = 0; inputIndex < row.length; inputIndex++) {
        sum += row[inputIndex] * current[inputIndex];
      }
      z.push(sum);
      next.push(isOutput ? sigmoid(sum) : activate(sum, network.activation));
    }

    zs.push(z);
    activations.push(next);
    current = next;
  }

  return { activations, zs };
}

export function predictProbability(network: Network, input: readonly number[]): number {
  const pass = forward(network, input);
  return pass.activations[pass.activations.length - 1][0];
}

type AdamState = {
  m: number[][][];
  v: number[][][];
  mb: number[][];
  vb: number[][];
};

function zeroAdam(network: Network): AdamState {
  return {
    m: network.weights.map((layer) => layer.map((row) => row.map(() => 0))),
    v: network.weights.map((layer) => layer.map((row) => row.map(() => 0))),
    mb: network.biases.map((layer) => layer.map(() => 0)),
    vb: network.biases.map((layer) => layer.map(() => 0)),
  };
}

export function trainMlp(
  X: readonly number[][],
  y: readonly number[],
  config: MlpConfig,
): TrainResult {
  const sizes = [X[0]?.length ?? 2, ...config.hidden, 1];
  const network = initNetwork(sizes, config.activation, config.seed);
  const layers = network.weights.length;

  const state = zeroAdam(network);
  const beta1 = 0.9;
  const beta2 = 0.999;
  const epsilon = 1e-8;

  const history: EpochRecord[] = [];
  const sampleEvery = Math.max(1, Math.floor(config.epochs / 80));
  const n = X.length || 1;

  for (let epoch = 1; epoch <= config.epochs; epoch++) {
    const gradW: number[][][] = network.weights.map((layer) =>
      layer.map((row) => new Array<number>(row.length).fill(0)),
    );
    const gradB: number[][] = network.biases.map((layer) => new Array<number>(layer.length).fill(0));

    let epochLoss = 0;
    let correct = 0;

    for (let i = 0; i < X.length; i++) {
      const pass = forward(network, X[i]);
      const output = pass.activations[layers][0];
      const target = y[i];

      const clipped = Math.min(1 - 1e-12, Math.max(1e-12, output));
      epochLoss += -(target * Math.log(clipped) + (1 - target) * Math.log(1 - clipped));
      if ((output >= 0.5 ? 1 : 0) === target) correct += 1;

      // Backpropagate: dL/dz for sigmoid + BCE simplifies to (a - y).
      const deltas: number[][] = new Array(layers);
      deltas[layers - 1] = [output - target];

      for (let layer = layers - 2; layer >= 0; layer--) {
        const nextDelta = deltas[layer + 1];
        const delta: number[] = [];
        for (let neuron = 0; neuron < network.weights[layer].length; neuron++) {
          let error = 0;
          for (let out = 0; out < network.weights[layer + 1].length; out++) {
            error += network.weights[layer + 1][out][neuron] * nextDelta[out];
          }
          delta.push(error * activateDerivative(pass.zs[layer][neuron], network.activation));
        }
        deltas[layer] = delta;
      }

      for (let layer = 0; layer < layers; layer++) {
        const inputActivation = pass.activations[layer];
        for (let out = 0; out < network.weights[layer].length; out++) {
          const delta = deltas[layer][out];
          for (let inputIndex = 0; inputIndex < inputActivation.length; inputIndex++) {
            gradW[layer][out][inputIndex] += delta * inputActivation[inputIndex];
          }
          gradB[layer][out] += delta;
        }
      }
    }

    // Average gradients, then apply the optimiser.
    const t = epoch;
    for (let layer = 0; layer < layers; layer++) {
      for (let out = 0; out < network.weights[layer].length; out++) {
        for (let inputIndex = 0; inputIndex < network.weights[layer][out].length; inputIndex++) {
          const g = gradW[layer][out][inputIndex] / n;
          if (config.optimizer === "adam") {
            state.m[layer][out][inputIndex] =
              beta1 * state.m[layer][out][inputIndex] + (1 - beta1) * g;
            state.v[layer][out][inputIndex] =
              beta2 * state.v[layer][out][inputIndex] + (1 - beta2) * g * g;
            const mHat = state.m[layer][out][inputIndex] / (1 - beta1 ** t);
            const vHat = state.v[layer][out][inputIndex] / (1 - beta2 ** t);
            network.weights[layer][out][inputIndex] -=
              (config.learningRate * mHat) / (Math.sqrt(vHat) + epsilon);
          } else {
            network.weights[layer][out][inputIndex] -= config.learningRate * g;
          }
        }

        const gb = gradB[layer][out] / n;
        if (config.optimizer === "adam") {
          state.mb[layer][out] = beta1 * state.mb[layer][out] + (1 - beta1) * gb;
          state.vb[layer][out] = beta2 * state.vb[layer][out] + (1 - beta2) * gb * gb;
          const mHat = state.mb[layer][out] / (1 - beta1 ** t);
          const vHat = state.vb[layer][out] / (1 - beta2 ** t);
          network.biases[layer][out] -= (config.learningRate * mHat) / (Math.sqrt(vHat) + epsilon);
        } else {
          network.biases[layer][out] -= config.learningRate * gb;
        }
      }
    }

    if (epoch % sampleEvery === 0 || epoch === config.epochs) {
      history.push({
        epoch,
        loss: epochLoss / n,
        accuracy: correct / n,
      });
    }
  }

  const final = history[history.length - 1] ?? { epoch: 0, loss: 0, accuracy: 0 };
  const parameters = network.weights.reduce(
    (sum, layer) => sum + layer.reduce((inner, row) => inner + row.length, 0),
    0,
  ) + network.biases.reduce((sum, layer) => sum + layer.length, 0);

  return {
    network,
    history,
    accuracy: final.accuracy,
    loss: final.loss,
    parameters,
  };
}
