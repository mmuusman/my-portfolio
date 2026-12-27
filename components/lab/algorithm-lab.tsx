"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Shuffle, StepForward } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { PuzzleBoard, Rooms, toggleDirt } from "@/components/lab/boards";
import { applyMove, isGoal, manhattan, moveForTile, shuffle, solveAStar, solveBfs, type Board, type Search } from "@/lib/algorithms/puzzle";
import { initialVacuum, stepVacuum, type AgentKind } from "@/lib/algorithms/vacuum";

type Method = "bfs" | "astar";
const METHODS: Record<Method, { name: string; solve: (board: Board) => Search; about: string }> = {
  bfs: { name: "Breadth-first", solve: solveBfs, about: "Explores every board one move away, then two, then three. The first solution it meets is a shortest one, but it opens many boards on the way." },
  astar: { name: "A*", solve: solveAStar, about: "Adds an estimate of the distance left, the Manhattan distance, and opens the most promising board first. Same length of answer, far fewer boards." },
};
const NO_PATH: Board[] = [];
const START: Board = [1, 2, 3, 0, 4, 6, 7, 5, 8];

function PuzzleLab() {
  const [board, setBoard] = useState<Board>(START);
  const [method, setMethod] = useState<Method>("bfs");
  const [plan, setPlan] = useState<{ method: Method; bfs: Search; astar: Search } | null>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("Slide a tile into the gap, or let a search solve it.");
  const path = plan ? plan[plan.method].path : NO_PATH;
  const last = path.length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (at >= last) return setPlaying(false);
      setAt(at + 1);
      setBoard(path[at + 1]);
      if (at + 1 === last) setNote("Solved.");
    }, 380);
    return () => window.clearTimeout(timer);
  }, [playing, at, last, path]);

  const clear = () => {
    setPlan(null);
    setAt(0);
    setPlaying(false);
  };
  const seek = (index: number) => {
    setPlaying(false);
    setAt(index);
    setBoard(path[index]);
  };
  const slide = (index: number) => {
    const move = moveForTile(board, index);
    if (!move) return;
    const next = applyMove(board, move);
    clear();
    setBoard(next);
    setNote(isGoal(next) ? "Solved by hand." : `Tile ${board[index]} moved. At least ${manhattan(next)} moves to go.`);
  };
  const solve = (chosen: Method) => {
    setMethod(chosen);
    if (isGoal(board)) return setNote("Already solved. Shuffle it first.");
    const found = { method: chosen, bfs: solveBfs(board), astar: solveAStar(board) };
    if (!found.bfs.solvable) {
      clear();
      return setNote("This board cannot be solved. It has an odd number of inversions, so no search is needed.");
    }
    setPlan(found);
    setAt(0);
    setPlaying(true);
    setNote(`${METHODS[chosen].name} found a solution in ${found[chosen].moves.length} moves.`);
  };
  const swapTwo = () => {
    clear();
    const next = [...board];
    const [a, b] = [next.findIndex((tile) => tile !== 0), next.findLastIndex((tile) => tile !== 0)];
    [next[a], next[b]] = [next[b], next[a]];
    setBoard(next);
    setNote("Two tiles were swapped by hand, which no legal move can do. Try to solve it.");
  };

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_1fr]">
      <div>
        <PuzzleBoard board={board} onSlide={slide} />
        <p role="status" className="mt-3 min-h-12 text-sm leading-6 text-muted">
          {note}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(METHODS) as Method[]).map((id) => (
            <button key={id} type="button" className={`btn ${method === id ? "btn-solid" : "btn-line"}`} onClick={() => solve(id)}>
              Solve with {METHODS[id].name}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-line btn-small"
            onClick={() => {
              clear();
              setBoard(shuffle(16 + Math.floor(Math.random() * 14)));
              setNote("Shuffled by walking backwards from the goal, so it can be solved.");
            }}
          >
            <Shuffle className="size-4" aria-hidden="true" /> Shuffle
          </button>
          <button type="button" className="btn btn-line btn-small" onClick={swapTwo}>
            Make it impossible
          </button>
        </div>
        <p className="mt-4 leading-7 text-muted">{METHODS[method].about}</p>

        {plan ? (
          <>
            <div className="mt-4 flex items-center gap-2">
              <button type="button" className="btn btn-line btn-small btn-icon" disabled={at === 0} onClick={() => seek(at - 1)} aria-label="Previous move">
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-line btn-small btn-icon" onClick={() => (at >= last ? (seek(0), setPlaying(true)) : setPlaying(!playing))} aria-label={playing && at < last ? "Pause" : "Play"}>
                {playing && at < last ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              </button>
              <button type="button" className="btn btn-line btn-small btn-icon" disabled={at >= last} onClick={() => seek(at + 1)} aria-label="Next move">
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
              <input type="range" min={0} max={last} value={at} onChange={(event) => seek(Number(event.target.value))} aria-label="Move in the solution" className="h-8 min-w-0 flex-1 accent-(--accent)" />
              <span className="w-14 text-right text-sm tabular-nums text-muted">
                {at} / {last}
              </span>
            </div>
            <table className="mt-5 w-full text-left text-sm tabular-nums">
              <caption className="sr-only">The two searches on the same board</caption>
              <thead className="text-muted">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">Search</th>
                  <th className="py-2 text-right font-normal">Moves</th>
                  <th className="py-2 text-right font-normal">Boards opened</th>
                </tr>
              </thead>
              <tbody>
                {(["bfs", "astar"] as const).map((id) => (
                  <tr key={id} className="border-b border-line">
                    <th className="py-2 font-medium">{METHODS[id].name}</th>
                    <td className="py-2 text-right">{plan[id].moves.length}</td>
                    <td className="py-2 text-right">
                      <span className="mr-3 inline-block h-1.5 max-w-24 rounded-full bg-accent align-middle max-sm:hidden" style={{ width: `${Math.max(1.5, (plan[id].expanded / plan.bfs.expanded) * 96)}px` }} aria-hidden="true" />
                      {plan[id].expanded.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}
      </div>
    </div>
  );
}

export const AGENTS: { id: AgentKind; name: string; about: string }[] = [
  { id: "reflex", name: "Reflex", about: "Sees only the current room. It never knows when to stop, so it keeps paying one point per move." },
  { id: "model", name: "Model-based", about: "Remembers what it has seen. Once both rooms are known to be clean it stops, and keeps its score." },
  { id: "random", name: "Random", about: "Picks any action. A useful baseline: if an agent cannot beat it, its rules are not helping." },
];

function VacuumLab() {
  const [agent, setAgent] = useState(AGENTS[0]);
  const [state, setState] = useState(() => initialVacuum());
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      const next = stepVacuum(agent.id, state);
      setState(next);
      if (next.done || next.steps >= 14) setRunning(false);
    }, 620);
    return () => window.clearTimeout(timer);
  }, [running, state, agent]);

  const reset = (next = agent) => {
    setAgent(next);
    setRunning(false);
    setState(initialVacuum());
  };

  return (
    <div className="grid gap-8 md:grid-cols-[17rem_1fr]">
      <div>
        <Rooms state={state} onToggle={(room) => setState(toggleDirt(state, room))} />
        <p className="mt-3 text-sm text-muted">
          Score <span className="font-medium tabular-nums text-foreground">{state.score}</span> after {state.steps} steps. Press a room to add or remove dirt.
        </p>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Agent">
          {AGENTS.map((item) => (
            <button key={item.id} type="button" className="choice" aria-pressed={item.id === agent.id} onClick={() => reset(item)}>
              {item.name}
            </button>
          ))}
        </div>
        <p className="mt-4 leading-7 text-muted">{agent.about}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-solid" disabled={state.done} onClick={() => setRunning(!running)}>
            {running ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />} {running ? "Pause" : "Run"}
          </button>
          <button type="button" className="btn btn-line" disabled={running || state.done} onClick={() => setState(stepVacuum(agent.id, state))}>
            <StepForward className="size-4" aria-hidden="true" /> Step
          </button>
          <button type="button" className="btn btn-line" onClick={() => reset()}>
            <RotateCcw className="size-4" aria-hidden="true" /> Reset
          </button>
        </div>
        <ol className="mt-5 h-40 space-y-1.5 overflow-y-auto border-t border-line pt-3 font-mono text-[13px] text-muted" aria-live="polite" aria-label="What the agent did, newest first" tabIndex={0} data-lenis-prevent>
          {state.log.length ? state.log.map((entry) => <li key={entry}>{entry}</li>) : <li>Both rooms start dirty. +10 for cleaning, −1 for each move.</li>}
        </ol>
      </div>
    </div>
  );
}

const TABS = [
  { id: "puzzle", name: "8-puzzle search" },
  { id: "vacuum", name: "Vacuum world" },
] as const;

export type AlgorithmTab = (typeof TABS)[number]["id"];

/** Interactive ports of the ai-labs-python notebooks. */
export function AlgorithmLab({ onTab }: { onTab?: (tab: AlgorithmTab) => void }) {
  const [tab, show] = useState<AlgorithmTab>("puzzle");
  const setTab = (next: AlgorithmTab) => {
    show(next);
    onTab?.(next);
  };
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = tab === "puzzle" ? "vacuum" : "puzzle";
    setTab(next);
    refs.current[next]?.focus();
  };
  return (
    <div>
      <div role="tablist" aria-label="Experiment" className="mb-6 flex gap-2" onKeyDown={onKeyDown}>
        {TABS.map((item) => (
          <button
            key={item.id}
            ref={(element) => {
              refs.current[item.id] = element;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-controls="algorithm-panel"
            aria-selected={tab === item.id}
            tabIndex={tab === item.id ? 0 : -1}
            className="choice"
            onClick={() => setTab(item.id)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="algorithm-panel" aria-labelledby={`tab-${tab}`}>
        {tab === "puzzle" ? <PuzzleLab /> : <VacuumLab />}
      </div>
    </div>
  );
}
