"use client";

import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { anchor, Stage } from "@/components/world/stage";
import { defaultRequest, journeySystem, simulateRequest, type RequestInput } from "@/lib/algorithms/request";
import { planPoint } from "@/lib/geometry";

const CONTROLS: { key: keyof RequestInput; label: string; options: [string, string][] }[] = [
  { key: "payload", label: "Question", options: [["valid", "Valid"], ["empty", "Empty"], ["large", "Far too long"]] },
  { key: "token", label: "Session", options: [["valid", "Valid"], ["missing", "Missing"], ["expired", "Expired"]] },
  { key: "traffic", label: "Traffic", options: [["normal", "Normal"], ["burst", "Too many requests"]] },
  { key: "database", label: "Database", options: [["up", "Working"], ["down", "Not answering"]] },
  { key: "model", label: "Model", options: [["up", "Working"], ["slow", "Too slow"], ["off", "No API key"]] },
];
const MARK = { ok: "Passed", stopped: "Stopped", fallback: "Fallback" } as const;

/** Sends a pretend AI request through a real-looking stack. Break any part to see where it stops and why. */
export function RequestLab({ stageClass = "h-[21rem] sm:h-[27rem] lg:h-[30rem]" }: { stageClass?: string }) {
  const [input, setInput] = useState(defaultRequest);
  const [shown, setShown] = useState(-1);
  const journey = simulateRequest(input);
  const last = journey.steps.length - 1;
  const running = shown >= 0 && shown < last;
  const visible = journey.steps.slice(0, shown + 1);
  const finished = shown >= last;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setShown(shown + 1), 1250);
    return () => window.clearTimeout(timer);
  }, [running, shown]);

  // The diagram moves between the route and whichever part is working.
  const system = {
    ...journeySystem,
    id: `journey-${JSON.stringify(input)}`,
    steps: journey.steps.map((step) => ({ from: step.node === "route" ? "browser" : "route", to: step.node, title: step.title, detail: step.detail })),
  };
  const current = journey.steps[shown];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-10">
      <div className="min-w-0">
        <Stage
          scene="architecture"
          formation="slabs"
          state={{ system, selected: null, step: shown, moving: running, blocked: current?.outcome === "stopped" ? (journey.blocked ?? null) : null }}
          className={stageClass}
          still={
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
              {journeySystem.edges.map(([from, to]) => {
                const [a, b] = [from, to].map((id) => journeySystem.nodes.find((node) => node.id === id)!).map((node) => planPoint(node.x, node.z));
                const lit = current?.node === to || (current?.node === "browser" && from === "browser");
                return <path key={to} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={lit ? "var(--accent)" : "var(--line-strong)"} strokeWidth={lit ? 2.5 : 1.5} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
          }
        >
          {journeySystem.nodes.map((node) => {
            const { x, y } = planPoint(node.x, node.z);
            return (
              <span key={node.id} {...anchor(node.id, x, y)} className="node-label" data-active={current?.node === node.id || undefined}>
                {node.label}
              </span>
            );
          })}
        </Stage>
        <fieldset className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <legend className="sr-only">Conditions for the request</legend>
          {CONTROLS.map((control) => (
            <label key={control.key} className="text-sm text-muted">
              {control.label}
              <select
                className="field mt-1 !min-h-11 !px-2.5 !py-1.5 !text-sm"
                value={input[control.key]}
                onChange={(event) => {
                  setInput({ ...input, [control.key]: event.target.value } as RequestInput);
                  setShown(-1);
                }}
              >
                {control.options.map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="flex flex-col">
        <button type="button" className="btn btn-solid self-start" onClick={() => setShown(0)} disabled={running}>
          <Play className="size-4" aria-hidden="true" /> {finished ? "Send it again" : running ? "Travelling…" : "Send the request"}
        </button>
        <ol className="mt-5 space-y-px" aria-live="polite">
          {visible.map((step) => (
            <li key={`${step.node}-${step.title}`} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-line py-3">
              <span className="font-medium">{step.title}</span>
              <span className="text-right text-sm tabular-nums text-muted">{step.ms.toLocaleString("en-US")} ms</span>
              <span className="text-sm leading-6 text-muted">{step.detail}</span>
              <span className={`text-right text-sm ${step.outcome === "ok" ? "text-good" : step.outcome === "stopped" ? "text-bad" : "text-violet"}`}>{MARK[step.outcome]}</span>
            </li>
          ))}
        </ol>
        {finished ? (
          <div className="panel mt-3 overflow-x-auto p-4 font-mono text-[13px] leading-6" tabIndex={0} role="group" aria-label="Response">
            <p className={journey.status < 400 ? "text-good" : "text-bad"}>
              HTTP {journey.status} {journey.statusText}
            </p>
            <pre className="mt-1 whitespace-pre-wrap text-muted">{JSON.stringify(journey.body, null, 2)}</pre>
          </div>
        ) : shown < 0 ? (
          <p className="mt-5 leading-7 text-muted">Choose the conditions, then send the request. It passes through each check in order, and stops at the first one that fails.</p>
        ) : null}
        <p className="mt-4 text-sm text-muted">Simulated in your browser. The timings are examples, not measurements.</p>
      </div>
    </div>
  );
}
