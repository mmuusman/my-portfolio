"use client";

import { ChevronLeft, ChevronRight, ExternalLink, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { anchor, Stage } from "@/components/world/stage";
import { systems, type SystemModel } from "@/data/architectures";
import { planPoint } from "@/lib/geometry";

function PlanStill({ system, step }: { system: SystemModel; step: number }) {
  const point = (id: string) => {
    const node = system.nodes.find((item) => item.id === id)!;
    return planPoint(node.x, node.z);
  };
  const current = system.steps[step];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
      {system.edges.map(([from, to]) => {
        const [a, b] = [point(from), point(to)];
        const lit = current && ((current.from === from && current.to === to) || (current.from === to && current.to === from));
        return <path key={`${from}-${to}`} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={lit ? "var(--accent)" : "var(--line-strong)"} strokeWidth={lit ? 2.5 : 1.5} strokeDasharray={lit ? "8 6" : undefined} vectorEffect="non-scaling-stroke" className={lit ? "animate-[flow-dash_0.8s_linear_infinite]" : ""} />;
      })}
    </svg>
  );
}

/** Walks through how a request moves between the parts of a system. Any part can be selected and read about. */
export function ArchitectureBoard({ models = systems, layer = "page", stageClass = "h-[23rem] @xl:h-[30rem] @4xl:h-[36rem]" }: { models?: SystemModel[]; layer?: "page" | "overlay"; stageClass?: string }) {
  const [systemIndex, setSystemIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const system = models[systemIndex];
  const last = system.steps.length - 1;
  const current = system.steps[step];
  const node = system.nodes.find((item) => item.id === selected);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => (step >= last ? setPlaying(false) : setStep(step + 1)), 2600);
    return () => window.clearTimeout(timer);
  }, [playing, step, last]);

  const go = (next: number) => {
    setPlaying(false);
    setSelected(null);
    setStep(Math.max(0, Math.min(last, next)));
  };

  return (
    <div className="@container">
      <div className="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_23rem] @4xl:gap-10">
        <div className="min-w-0">
          {models.length > 1 ? (
            <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 @4xl:mx-0 @4xl:px-0" role="group" aria-label="System">
              {models.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={i === systemIndex}
                  className="choice"
                  onClick={() => {
                    setSystemIndex(i);
                    setSelected(null);
                    setStep(0);
                    setPlaying(false);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          ) : null}
          <Stage
            scene="architecture"
            layer={layer}
            formation="slabs"
            state={{ system, selected: selected ?? null, step, moving: playing, blocked: null }}
            still={<PlanStill system={system} step={step} />}
            className={stageClass}
          >
            {system.nodes.map((item) => {
              const { x, y } = planPoint(item.x, item.z);
              const lit = !selected && (current.from === item.id || current.to === item.id);
              return (
                <button key={`${system.id}-${item.id}`} type="button" {...anchor(item.id, x, y)} aria-pressed={selected === item.id} data-active={lit || undefined} className="node-label" onClick={() => setSelected((value) => (value === item.id ? null : item.id))}>
                  {item.label}
                </button>
              );
            })}
          </Stage>
        </div>

        <div className="flex flex-col @4xl:justify-center">
          <p className="text-sm text-muted">
            {system.conceptual ? "Conceptual model, not a specific repository." : "Checked against the source of this repository."}{" "}
            {system.source ? (
              <a href={system.source} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1">
                View source <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : null}
          </p>
          <p className="mt-3 text-foreground">{system.summary}</p>

          <div className="panel mt-6 min-h-[13.5rem] p-5" aria-live="polite">
            {node ? (
              <>
                <h3 className="title text-xl">{node.label}</h3>
                <p className="mt-1 font-mono text-[13px] text-accent">{node.tech}</p>
                <p className="mt-3 leading-7 text-muted">{node.role}</p>
                <button type="button" className="link mt-3 text-sm" onClick={() => setSelected(null)}>
                  Back to the request
                </button>
              </>
            ) : (
              <>
                <p className="font-mono text-[13px] text-muted">
                  Step {step + 1} of {last + 1}
                </p>
                <h3 className="title mt-1 text-xl">{current.title}</h3>
                <p className="mt-3 leading-7 text-muted">{current.detail}</p>
              </>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button type="button" className="btn btn-line btn-icon" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-solid flex-1"
              onClick={() => {
                setSelected(null);
                if (!playing && step >= last) setStep(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {playing ? "Pause" : step >= last ? "Send it again" : "Send a request"}
            </button>
            <button type="button" className="btn btn-line btn-icon" onClick={() => go(step + 1)} disabled={step >= last} aria-label="Next step">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">Select any part of the diagram to read what it does. Drag sideways to turn it.</p>
        </div>
      </div>
    </div>
  );
}
