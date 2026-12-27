"use client";

import { AlertTriangle, CheckCircle2, Info, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { anchor, Stage } from "@/components/world/stage";
import { describe, linked, partOrder, parts, presets, review, toggleLink, togglePart, toSystem, type Design, type PartId } from "@/lib/algorithms/builder";
import { planPoint } from "@/lib/geometry";

const ICON = { problem: AlertTriangle, advice: Info, good: CheckCircle2 };
const TONE = { problem: "text-bad", advice: "text-violet", good: "text-good" };
const WORD = { problem: "Problem", advice: "Consider", good: "Good" };

/** Put an AI application together from parts, and have the design reviewed as you go. */
export function BuilderLab({ stageClass = "h-[23rem] sm:h-[29rem] lg:h-[34rem]" }: { stageClass?: string }) {
  const [design, setDesign] = useState<Design>(presets[0].design);
  const [from, setFrom] = useState<PartId | null>(null);
  const [message, setMessage] = useState("Add parts, then press one and another to connect them.");
  const findings = review(design);
  const problems = findings.filter((item) => item.level === "problem");
  const flagged = new Set(problems.flatMap((item) => item.parts));
  // A link is at fault when one problem names both of its ends.
  const faults = design.links.filter(([a, b]) => problems.some((item) => item.parts.includes(a) && item.parts.includes(b))).map((link) => link.join("-"));

  const change = (next: Design, text: string) => {
    setDesign(next);
    setFrom(null);
    setMessage(text);
  };
  const press = (id: PartId) => {
    if (!from) {
      setFrom(id);
      setMessage(`${parts[id].label} selected. Press another part to connect it, or this one again to cancel.`);
    } else if (from === id) {
      setFrom(null);
      setMessage("Cancelled.");
    } else {
      change(toggleLink(design, from, id), `${parts[from].label} and ${parts[id].label} ${linked(design, from, id) ? "disconnected" : "connected"}.`);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-10">
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Starting points">
          {presets.map((preset) => (
            <button key={preset.id} type="button" className="choice" onClick={() => change(preset.design, `${preset.name} loaded.`)}>
              {preset.name}
            </button>
          ))}
        </div>
        <Stage
          scene="architecture"
          formation="slabs"
          state={{ system: toSystem(design), selected: from, step: -1, moving: false, blocked: null, faults }}
          className={stageClass}
          still={
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
              {design.links.map(([a, b]) => {
                const [p, q] = [a, b].map((id) => planPoint(parts[id].x, parts[id].z));
                return <path key={`${a}-${b}`} d={`M${p.x} ${p.y} L${q.x} ${q.y}`} stroke={faults.includes(`${a}-${b}`) ? "var(--bad)" : "var(--accent)"} strokeWidth="2" vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
          }
        >
          {design.parts.map((id) => {
            const { x, y } = planPoint(parts[id].x, parts[id].z);
            return (
              <button key={id} type="button" {...anchor(id, x, y)} aria-pressed={from === id} className="node-label" onClick={() => press(id)}>
                {flagged.has(id) ? <AlertTriangle className="size-3.5 text-bad" aria-label="Has a problem" /> : null}
                {parts[id].label}
              </button>
            );
          })}
        </Stage>
        <p role="status" className="mt-2 min-h-6 text-sm text-muted">
          {message}
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Parts">
          {partOrder.map((id) => {
            const used = design.parts.includes(id);
            return (
              <button key={id} type="button" className="choice" aria-pressed={used} onClick={() => change(togglePart(design, id), `${parts[id].label} ${used ? "removed" : "added"}.`)}>
                {used ? <Minus className="size-3.5" aria-hidden="true" /> : <Plus className="size-3.5" aria-hidden="true" />}
                {parts[id].label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:pt-14">
        <h3 className="title text-xl">{problems.length ? `${problems.length} ${problems.length === 1 ? "problem" : "problems"} to fix` : "No problems found"}</h3>
        <ul className="mt-4 space-y-3" aria-live="polite">
          {findings.map((item) => {
            const Icon = ICON[item.level];
            return (
              <li key={item.text} className="flex gap-3 leading-6">
                <Icon className={`mt-1 size-4 shrink-0 ${TONE[item.level]}`} aria-hidden="true" />
                <span className="text-muted">
                  <span className={`font-medium ${TONE[item.level]}`}>{WORD[item.level]}.</span> {item.text}
                </span>
              </li>
            );
          })}
          {findings.length === 0 ? <li className="text-muted">So far so good. Add a backend and a model to give it something to do.</li> : null}
        </ul>
        <h3 className="title mt-8 text-xl">What happens to a request</h3>
        <p className="mt-2 leading-7 text-muted">{describe(design)}</p>
        <p className="mt-6 text-sm text-muted">These rules cover common mistakes. They are a teaching aid, not a security review.</p>
      </div>
    </div>
  );
}
