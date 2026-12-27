"use client";

import { useEffect, useState } from "react";
import { createNetwork, dataset, evaluate, forward, trainEpoch } from "@/lib/algorithms/mlp";
import { NETWORK_SIZES } from "@/lib/identity";

const samples = dataset("xor");
const GOOD = 0.97;

/** A small network that learns while you watch. Its real weights and activations drive the scene. */
export function useNetwork() {
  const [net, setNet] = useState(() => createNetwork(NETWORK_SIZES));
  const [epoch, setEpoch] = useState(0);
  const [running, setRunning] = useState(false);
  const [input, setInput] = useState<[number, number]>([0.6, -0.4]);
  const { accuracy } = evaluate(net, samples);
  const activations = forward(net, input);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      let next = net;
      for (let i = 0; i < 10; i++) next = trainEpoch(next, samples, 0.9);
      setNet(next);
      setEpoch(epoch + 10);
      if (epoch > 5000 || evaluate(next, samples).accuracy >= GOOD) setRunning(false);
    }, 45);
    return () => window.clearTimeout(timer);
  }, [running, net, epoch]);

  return {
    scene: { sizes: NETWORK_SIZES, weights: net.weights, activations },
    input,
    setInput,
    answer: activations.at(-1)![0],
    accuracy,
    epoch,
    running,
    learned: accuracy >= GOOD,
    toggle: () => setRunning(!running),
    forget() {
      setRunning(false);
      setNet(createNetwork(NETWORK_SIZES, 7 + epoch));
      setEpoch(0);
    },
  };
}

export type NetworkDemo = ReturnType<typeof useNetwork>;
