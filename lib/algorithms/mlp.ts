import { seededRandom } from "@/lib/random";

/** A small feed-forward network with tanh hidden layers and a sigmoid output, trained by backpropagation. */
export type Network = { sizes: number[]; weights: number[][][]; biases: number[][] };
export type Sample = { x: [number, number]; y: 0 | 1 };
export type DatasetId = "xor" | "ring" | "diagonal";

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function createNetwork(sizes: number[], seed = 7): Network {
  const random = seededRandom(seed);
  const spread = () => (random() * 2 - 1) * 1.1;
  return {
    sizes,
    weights: sizes.slice(1).map((count, layer) => Array.from({ length: count }, () => Array.from({ length: sizes[layer] }, spread))),
    biases: sizes.slice(1).map((count) => Array.from({ length: count }, () => spread() * 0.3)),
  };
}

/** Activations of every layer, input first. */
export function forward(net: Network, input: number[]): number[][] {
  const layers = [input];
  net.weights.forEach((matrix, layer) => {
    const previous = layers[layer];
    const last = layer === net.weights.length - 1;
    layers.push(
      matrix.map((row, j) => {
        const z = row.reduce((sum, weight, k) => sum + weight * previous[k], net.biases[layer][j]);
        return last ? sigmoid(z) : Math.tanh(z);
      }),
    );
  });
  return layers;
}

export const predict = (net: Network, input: number[]) => forward(net, input).at(-1)![0];

/** One pass over the samples with averaged gradients. Returns a new network. */
export function trainEpoch(net: Network, samples: Sample[], rate: number): Network {
  const weightGrad = net.weights.map((matrix) => matrix.map((row) => row.map(() => 0)));
  const biasGrad = net.biases.map((row) => row.map(() => 0));
  for (const { x, y } of samples) {
    const layers = forward(net, x);
    // Cross-entropy loss with a sigmoid output leaves this simple error term.
    let delta = [layers.at(-1)![0] - y];
    for (let layer = net.weights.length - 1; layer >= 0; layer--) {
      const input = layers[layer];
      delta.forEach((d, j) => {
        biasGrad[layer][j] += d;
        input.forEach((value, k) => (weightGrad[layer][j][k] += d * value));
      });
      if (layer > 0) delta = input.map((value, k) => delta.reduce((sum, d, j) => sum + d * net.weights[layer][j][k], 0) * (1 - value * value));
    }
  }
  const scale = rate / samples.length;
  return {
    sizes: net.sizes,
    weights: net.weights.map((matrix, l) => matrix.map((row, j) => row.map((weight, k) => weight - scale * weightGrad[l][j][k]))),
    biases: net.biases.map((row, l) => row.map((bias, j) => bias - scale * biasGrad[l][j])),
  };
}

export function evaluate(net: Network, samples: Sample[]) {
  let loss = 0;
  let correct = 0;
  for (const { x, y } of samples) {
    const p = Math.min(1 - 1e-7, Math.max(1e-7, predict(net, x)));
    loss -= y ? Math.log(p) : Math.log(1 - p);
    if (p > 0.5 === Boolean(y)) correct++;
  }
  return { loss: loss / samples.length, accuracy: correct / samples.length };
}

export function dataset(id: DatasetId, count = 120, seed = 3): Sample[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, () => {
    const x: [number, number] = [random() * 2 - 1, random() * 2 - 1];
    const label = id === "xor" ? x[0] * x[1] < 0 : id === "ring" ? Math.hypot(...x) < 0.62 : x[0] + x[1] > 0;
    return { x, y: label ? 1 : 0 };
  });
}
