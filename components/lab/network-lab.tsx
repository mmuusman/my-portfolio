"use client";

import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { anchor, Stage } from "@/components/world/stage";
import { createNetwork, dataset, evaluate, forward, predict, trainEpoch, type DatasetId, type Network, type Sample } from "@/lib/algorithms/mlp";
import { theme } from "@/lib/theme";

const SIZES = [2, 5, 5, 1];
const DATASETS: { id: DatasetId; name: string; samples: Sample[] }[] = [
  { id: "xor", name: "Checkerboard", samples: dataset("xor") },
  { id: "ring", name: "Ring", samples: dataset("ring") },
  { id: "diagonal", name: "Diagonal", samples: dataset("diagonal") },
];
const LAYERS = ["Input", "Hidden 1", "Hidden 2", "Output"];
const EPOCHS_PER_TICK = 8;

function NetworkStill({ net }: { net: Network }) {
  const at = (layer: number, index: number) => [12 + layer * 25.3, 46 + (index - (SIZES[layer] - 1) / 2) * 15] as const;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {net.weights.flatMap((matrix, layer) =>
        matrix.flatMap((row, to) =>
          row.map((weight, from) => {
            const [x1, y1] = at(layer, from);
            const [x2, y2] = at(layer + 1, to);
            return <line key={`${layer}-${from}-${to}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={weight >= 0 ? "var(--accent)" : "var(--violet)"} strokeOpacity={0.25 + Math.min(0.7, Math.abs(weight) / 4)} strokeWidth={0.6 + Math.min(4, Math.abs(weight) * 1.2)} vectorEffect="non-scaling-stroke" />;
          }),
        ),
      )}
      {SIZES.flatMap((count, layer) => Array.from({ length: count }, (_, i) => {
        const [x, y] = at(layer, i);
        return <ellipse key={`${layer}-${i}`} cx={x} cy={y} rx="1.6" ry="2.6" fill="var(--foreground)" />;
      }))}
    </svg>
  );
}

/** What the network answers for every point of the plane, with the training points on top. */
function DecisionMap({ net, samples, probe, onProbe }: { net: Network; samples: Sample[]; probe: [number, number]; onProbe: (point: [number, number]) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { value } = theme.useStore();

  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const style = getComputedStyle(canvas);
    const [positive, negative, ink, paper] = ["--accent", "--violet", "--foreground", "--background"].map((name) => style.getPropertyValue(name).trim());
    const size = canvas.width;
    const cells = 36;
    const cell = size / cells;
    context.fillStyle = paper;
    context.fillRect(0, 0, size, size);
    for (let row = 0; row < cells; row++) {
      for (let col = 0; col < cells; col++) {
        const p = predict(net, [((col + 0.5) / cells) * 2 - 1, 1 - ((row + 0.5) / cells) * 2]);
        context.globalAlpha = 0.08 + Math.abs(p - 0.5) * 1.1;
        context.fillStyle = p > 0.5 ? positive : negative;
        context.fillRect(col * cell, row * cell, cell, cell);
      }
    }
    context.globalAlpha = 1;
    context.lineWidth = 2;
    for (const { x, y } of samples) {
      const [px, py] = [((x[0] + 1) / 2) * size, ((1 - x[1]) / 2) * size];
      context.beginPath();
      // Shape carries the class as well as colour.
      if (y) context.arc(px, py, 5, 0, Math.PI * 2);
      else context.rect(px - 4.5, py - 4.5, 9, 9);
      context.fillStyle = y ? positive : negative;
      context.fill();
      context.strokeStyle = paper;
      context.stroke();
    }
    const [px, py] = [((probe[0] + 1) / 2) * size, ((1 - probe[1]) / 2) * size];
    context.strokeStyle = ink;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(px, py, 13, 0, Math.PI * 2);
    context.stroke();
  }, [net, samples, probe, value]);

  return (
    <canvas
      ref={ref}
      width={360}
      height={360}
      role="img"
      aria-label="Map of the network's answers across both inputs. Use the two sliders below to choose a point."
      className="aspect-square w-full max-w-[18rem] cursor-crosshair rounded-lg border border-line"
      onPointerDown={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        onProbe([((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2]);
      }}
    />
  );
}

/** Trains a real 2-5-5-1 network in the browser and shows its weights, activations and answers as they change. */
export function NetworkLab({ stageClass = "h-[21rem] @xl:h-[27rem] @4xl:h-[32rem]" }: { stageClass?: string }) {
  const [set, setSet] = useState(DATASETS[0]);
  const [net, setNet] = useState(() => createNetwork(SIZES));
  const [epoch, setEpoch] = useState(0);
  const [running, setRunning] = useState(false);
  const [probe, setProbe] = useState<[number, number]>([0.5, 0.5]);
  const activations = forward(net, probe);
  const { loss, accuracy } = evaluate(net, set.samples);
  const answer = activations[3][0];
  const learned = accuracy > 0.985 && loss < 0.05;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      let next = net;
      for (let i = 0; i < EPOCHS_PER_TICK; i++) next = trainEpoch(next, set.samples, 0.9);
      setNet(next);
      setEpoch(epoch + EPOCHS_PER_TICK);
      if (epoch > 6000 || (accuracy > 0.99 && loss < 0.02)) setRunning(false);
    }, 45);
    return () => window.clearTimeout(timer);
  }, [running, net, set, epoch, accuracy, loss]);

  const restart = (nextSet = set) => {
    setRunning(false);
    setSet(nextSet);
    setNet(createNetwork(SIZES, 7 + epoch));
    setEpoch(0);
  };

  return (
    <div className="@container">
      <div className="grid gap-8 @4xl:grid-cols-[minmax(0,1fr)_19rem] @4xl:gap-10">
        <div className="min-w-0">
          <Stage scene="network" formation="layers" state={{ sizes: SIZES, weights: net.weights, activations, pulse: epoch }} still={<NetworkStill net={net} />} className={`cursor-grab ${stageClass}`}>
            {LAYERS.map((name, layer) => (
              <span key={name} {...anchor(`layer-${layer}`, 12 + layer * 25.3, 94)} className="text-[13px] text-muted">
                {name}
              </span>
            ))}
          </Stage>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-solid" onClick={() => setRunning(!running)}>
              {running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {running ? "Pause" : epoch ? "Keep training" : "Train it"}
            </button>
            <button
              type="button"
              className="btn btn-line"
              disabled={running}
              onClick={() => {
                setNet(trainEpoch(net, set.samples, 0.9));
                setEpoch(epoch + 1);
              }}
            >
              <StepForward className="size-4" aria-hidden="true" /> One step
            </button>
            <button type="button" className="btn btn-line" onClick={() => restart()}>
              <RotateCcw className="size-4" aria-hidden="true" /> Forget
            </button>
            <div className="flex flex-wrap gap-2 @xl:ml-auto" role="group" aria-label="Pattern to learn">
              {DATASETS.map((item) => (
                <button key={item.id} type="button" className="choice" aria-pressed={item.id === set.id} onClick={() => restart(item)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col @4xl:justify-center">
          <div className="grid gap-5 @xl:grid-cols-[18rem_1fr] @4xl:grid-cols-1">
            <DecisionMap net={net} samples={set.samples} probe={probe} onProbe={setProbe} />
            <div>
              <dl className="grid grid-cols-3 gap-3 tabular-nums">
                {[["Epoch", epoch], ["Loss", loss.toFixed(3)], ["Correct", `${Math.round(accuracy * 100)}%`]].map(([name, value]) => (
                  <div key={name}>
                    <dt className="text-[13px] text-muted">{name}</dt>
                    <dd className="title text-xl">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 space-y-2">
                {(["Input 1", "Input 2"] as const).map((name, i) => (
                  <label key={name} className="flex items-center gap-3 text-sm text-muted">
                    <span className="w-14 shrink-0">{name}</span>
                    <input type="range" min={-1} max={1} step={0.02} value={probe[i]} onChange={(event) => setProbe(i ? [probe[0], Number(event.target.value)] : [Number(event.target.value), probe[1]])} className="h-8 min-w-0 flex-1 accent-(--accent)" />
                  </label>
                ))}
              </div>
              <p className="mt-2 text-sm">
                Answer for this point: <strong className="font-medium">{answer > 0.5 ? "circle" : "square"}</strong> <span className="text-muted">({Math.round(Math.max(answer, 1 - answer) * 100)}% sure)</span>
              </p>
            </div>
          </div>
          <p role="status" className="mt-4 min-h-12 text-sm leading-6 text-muted">
            {learned ? "Learned. The hidden layers now bend the plane so one output can split it." : running ? "Backpropagation is adjusting 51 weights and biases." : epoch ? "Paused. Move the point to see how a signal passes through." : "The weights are random, so the map is wrong. Training corrects them a little at a time."}
          </p>
        </div>
      </div>
    </div>
  );
}
