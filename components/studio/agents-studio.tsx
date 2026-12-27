"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { AGENTS } from "@/components/lab/algorithm-lab";
import { Rooms, toggleDirt } from "@/components/lab/boards";
import { NotebookNote } from "@/components/studio/notebook-note";
import { compareAgents, type EpisodeSummary } from "@/lib/algorithms/episodes";
import { initialVacuum, stepVacuum, type AgentKind, type Room, type VacuumState } from "@/lib/algorithms/vacuum";
import { milliseconds } from "@/lib/measure";

const MAX_STEPS = 14;
const EPISODES = 1000;

/** The agent's rule in words, for the state it is about to act on. */
function reason(agent: AgentKind, state: VacuumState) {
  if (state.done) return "The agent has stopped. It remembers both rooms as clean.";
  if (agent === "random") return "It picks left, right or clean with equal chance, whatever the room looks like.";
  const here = state.at;
  const other = here === "A" ? "B" : "A";
  if (state.dirty[here]) return `Room ${here} is dirty, so the rule says clean it.`;
  if (agent === "model" && state.memory[other] === "clean") return `Room ${here} is clean and it remembers room ${other} as clean, so it will stop.`;
  if (agent === "model") return `Room ${here} is clean and it does not know room ${other} to be clean, so it goes to look.`;
  return `Room ${here} is clean, so the rule says move to ${other}. It cannot tell whether that is needed.`;
}

/** The vacuum-world notebook with its whole history, so any step can be undone and compared. */
export function AgentsStudio() {
  const [agent, setAgent] = useState(AGENTS[0]);
  const [history, setHistory] = useState<VacuumState[]>(() => [initialVacuum()]);
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<{ rows: EpisodeSummary[]; ms: number } | null>(null);
  const state = history[at];
  const stopped = state.done || state.steps >= MAX_STEPS;

  const forward = () => {
    if (at < history.length - 1) return setAt(at + 1);
    setHistory([...history, stepVacuum(agent.id, state)]);
    setAt(at + 1);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (stopped) return setRunning(false);
      if (at < history.length - 1) return setAt(at + 1);
      setHistory([...history, stepVacuum(agent.id, state)]);
      setAt(at + 1);
    }, 640);
    return () => window.clearTimeout(timer);
  }, [running, stopped, at, history, agent, state]);

  const reset = (next = agent, first = initialVacuum()) => {
    setAgent(next);
    setRunning(false);
    setHistory([first]);
    setAt(0);
  };
  const tip = (room: Room) => {
    setRunning(false);
    // Changing a room by hand starts a new future from this point.
    setHistory([...history.slice(0, at), toggleDirt(state, room)]);
  };

  return (
    <div className="@container p-4 sm:p-7">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Agent">
        {AGENTS.map((item) => (
          <button key={item.id} type="button" className="choice" aria-pressed={item.id === agent.id} onClick={() => reset(item)}>
            {item.name}
          </button>
        ))}
      </div>
      <p className="mt-3 max-w-3xl leading-7 text-muted">{agent.about}</p>

      <div className="mt-6 grid gap-x-10 gap-y-7 @3xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <Rooms state={state} onToggle={tip} className="gap-3! @xl:[&>button]:aspect-[4/3]">
            {(room) => <span className="absolute right-3 top-2.5 text-[13px] text-muted">{agent.id === "model" ? (state.memory[room] ? `Remembered ${state.memory[room]}` : "Not seen yet") : ""}</span>}
          </Rooms>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" className="btn btn-line btn-icon" disabled={at === 0} onClick={() => { setRunning(false); setAt(at - 1); }} aria-label="Step back">
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-solid" disabled={stopped} onClick={() => setRunning(!running)}>
              {running && !stopped ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />} {running && !stopped ? "Pause" : "Run"}
            </button>
            <button type="button" className="btn btn-line btn-icon" disabled={stopped || running} onClick={forward} aria-label="Step forward">
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <button type="button" className="btn btn-line" onClick={() => reset()}>
              <RotateCcw className="size-4" aria-hidden="true" /> Start over
            </button>
          </div>
          <p className="mt-3 text-sm text-muted">Press a room to add or remove dirt. An agent is stopped after {MAX_STEPS} steps.</p>
        </div>

        <div>
          <dl className="grid grid-cols-3 gap-4 tabular-nums">
            {[
              ["Score", state.score],
              ["Step", state.steps],
              ["At", `Room ${state.at}`],
            ].map(([name, value]) => (
              <div key={name}>
                <dt className="text-sm text-muted">{name}</dt>
                <dd className="title text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="panel mt-4 p-4" role="status">
            <p className="text-sm text-muted">What it does next, and why</p>
            <p className="mt-1 min-h-14 leading-7">{stopped && !state.done ? `Stopped at the limit of ${MAX_STEPS} steps. It would have kept going.` : reason(agent.id, state)}</p>
          </div>
          <ol className="mt-4 h-44 space-y-1.5 overflow-y-auto border-t border-line pt-3 font-mono text-[13px] text-muted" aria-label="What the agent did, newest first" tabIndex={0} data-lenis-prevent>
            {state.log.length ? state.log.map((entry) => <li key={entry}>{entry}</li>) : <li>Both rooms start dirty. +10 for cleaning, −1 for each move.</li>}
          </ol>
        </div>
      </div>

      <section aria-labelledby="episodes-title" className="mt-12 border-t border-line pt-8">
        <h3 id="episodes-title" className="title text-xl">
          One run can be luck
        </h3>
        <p className="mt-2 max-w-2xl leading-7 text-muted">Runs every agent on the same {EPISODES.toLocaleString("en-US")} random starts, up to {MAX_STEPS} steps each, and averages the results.</p>
        <button
          type="button"
          className="btn btn-line btn-small mt-4"
          onClick={() => {
            const from = performance.now();
            const rows = compareAgents(EPISODES, MAX_STEPS);
            setResult({ rows, ms: performance.now() - from });
          }}
        >
          <Timer className="size-4" aria-hidden="true" /> {result ? "Run them again" : "Run a thousand starts"}
        </button>
        <div aria-live="polite">
          {result ? (
            <>
              <table className="mt-4 w-full max-w-2xl text-left text-sm tabular-nums">
                <caption className="sr-only">Averages over random starts</caption>
                <thead className="text-muted">
                  <tr className="border-b border-line-strong">
                    <th className="py-2 font-normal">Agent</th>
                    <th className="py-2 text-right font-normal">Average score</th>
                    <th className="py-2 text-right font-normal">Average steps</th>
                    <th className="py-2 text-right font-normal">Ended clean</th>
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row) => (
                    <tr key={row.agent} className="border-b border-line">
                      <th scope="row" className="py-2 font-medium">
                        {AGENTS.find((item) => item.id === row.agent)!.name}
                      </th>
                      <td className="py-2 text-right">{row.score.toFixed(1)}</td>
                      <td className="py-2 text-right">{row.steps.toFixed(1)}</td>
                      <td className="py-2 text-right">{Math.round(row.clean * 100)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-muted">
                {(EPISODES * 3).toLocaleString("en-US")} runs took {milliseconds(result.ms)} on this device.
              </p>
            </>
          ) : null}
        </div>
      </section>

      <div className="mt-12 border-t border-line pt-8">
        <NotebookNote />
      </div>
    </div>
  );
}
