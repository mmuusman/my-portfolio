"use client";

import { Play, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0] as const;
const INITIAL_START = [1, 2, 3, 0, 4, 6, 7, 5, 8];

function legalMoves(state: number[]): { next: number[]; move: string }[] {
  const idx = state.indexOf(0);
  const row = Math.floor(idx / 3);
  const col = idx % 3;
  const out: { next: number[]; move: string }[] = [];
  const swap = (target: number, move: string) => {
    const next = [...state];
    [next[idx], next[target]] = [next[target], next[idx]];
    out.push({ next, move });
  };
  if (row > 0) swap(idx - 3, "Up");
  if (row < 2) swap(idx + 3, "Down");
  if (col > 0) swap(idx - 1, "Left");
  if (col < 2) swap(idx + 1, "Right");
  return out;
}

function solveBfs(start: number[]): number[][] | null {
  const goalKey = GOAL.join(",");
  const startKey = start.join(",");
  if (startKey === goalKey) return [start];
  const queue: { state: number[]; path: number[][] }[] = [{ state: start, path: [start] }];
  const visited = new Set<string>([startKey]);
  while (queue.length > 0 && visited.size < 20000) {
    const current = queue.shift()!;
    for (const { next } of legalMoves(current.state)) {
      const key = next.join(",");
      if (visited.has(key)) continue;
      const nextPath = [...current.path, next];
      if (key === goalKey) return nextPath;
      visited.add(key);
      queue.push({ state: next, path: nextPath });
    }
  }
  return null;
}

function shuffleFromGoal(steps = 10): number[] {
  let state: number[] = [...GOAL];
  let prev = "";
  for (let i = 0; i < steps; i++) {
    const options = legalMoves(state).filter((m) => m.next.join(",") !== prev);
    const pick = options[Math.floor(Math.random() * options.length)];
    prev = state.join(",");
    state = pick.next;
  }
  return state;
}

type Tab = "puzzle" | "vacuum";
type Room = "A" | "B";

export function AiLabPreview() {
  const [tab, setTab] = useState<Tab>("puzzle");
  const [board, setBoard] = useState<number[]>(INITIAL_START);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState("Click a tile next to blank, or run BFS.");
  const [solving, setSolving] = useState(false);

  // Vacuum world state (matching Vacuum_World_Simulation.ipynb)
  const [rooms, setRooms] = useState<Record<Room, boolean>>({ A: true, B: true }); // true = dirty
  const [agent, setAgent] = useState<Room>("A");
  const [score, setScore] = useState(0);
  const [log, setLog] = useState<string[]>(["Env initialized: A=Dirty, B=Dirty, Agent=A"]);
  const timerRef = useRef<number | null>(null);

  const clearAnim = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSolving(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const isSolved = board.every((v, i) => v === GOAL[i]);

  const handleTileClick = (index: number) => {
    if (solving) return;
    const blank = board.indexOf(0);
    const sameRow = Math.floor(index / 3) === Math.floor(blank / 3) && Math.abs(index - blank) === 1;
    const sameCol = index % 3 === blank % 3 && Math.abs(index - blank) === 3;
    if (!sameRow && !sameCol) return;
    const next = [...board];
    [next[blank], next[index]] = [next[index], next[blank]];
    setBoard(next);
    setMoves((m) => m + 1);
    setStatus(next.every((v, i) => v === GOAL[i]) ? "Solved! Goal state reached." : "Tile moved.");
  };

  const handleShuffle = () => {
    clearAnim();
    setBoard(shuffleFromGoal(9));
    setMoves(0);
    setStatus("Shuffled (solvable). Try solving or click BFS.");
  };

  const handleSolve = () => {
    if (solving) return;
    if (isSolved) {
      setStatus("Already solved.");
      return;
    }
    const path = solveBfs(board);
    if (!path) {
      setStatus("Search limit reached — try shuffling.");
      return;
    }
    if (path.length < 2) {
      setStatus("Already solved.");
      return;
    }
    setSolving(true);
    setStatus(`BFS found optimal path in ${path.length - 1} moves.`);
    let step = 1;
    timerRef.current = window.setInterval(() => {
      setBoard(path[step]);
      setMoves((m) => m + 1);
      step += 1;
      if (step >= path.length) {
        clearAnim();
        setStatus(`BFS complete! Goal reached in ${path.length - 1} moves.`);
      }
    }, 340);
  };

  const stepVacuum = () => {
    if (rooms[agent]) {
      setRooms((prev) => ({ ...prev, [agent]: false }));
      setScore((s) => s + 10);
      setLog((l) => [`Cleaned Room ${agent} (+10)`, ...l].slice(0, 4));
    } else {
      const target: Room = agent === "A" ? "B" : "A";
      setAgent(target);
      setScore((s) => s - 1);
      const note = !rooms.A && !rooms.B ? " (reflex agent has no memory)" : "";
      setLog((l) => [`Moved ${agent} → ${target} (−1)${note}`, ...l].slice(0, 4));
    }
  };

  const resetVacuum = () => {
    setRooms({ A: true, B: true });
    setAgent("A");
    setScore(0);
    setLog(["Env reset: A=Dirty, B=Dirty, Agent=A"]);
  };

  return (
    <div
      data-lenis-prevent
      className="flex h-full w-full flex-col overflow-hidden bg-[var(--preview-bg)] p-3 text-foreground sm:p-4"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex gap-1.5" role="tablist" aria-label="AI Lab simulations">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "puzzle"}
            onClick={() => setTab("puzzle")}
            className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
              tab === "puzzle"
                ? "border border-accent/40 bg-accent/15 text-accent-strong"
                : "border border-transparent text-muted hover:text-foreground"
            }`}
          >
            8-Puzzle BFS
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "vacuum"}
            onClick={() => setTab("vacuum")}
            className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors ${
              tab === "vacuum"
                ? "border border-accent/40 bg-accent/15 text-accent-strong"
                : "border border-transparent text-muted hover:text-foreground"
            }`}
          >
            Vacuum World
          </button>
        </div>
        <span className="hidden font-mono text-[10px] text-muted sm:inline">
          {tab === "puzzle" ? `Moves: ${moves}` : `Score: ${score}`}
        </span>
      </div>

      {tab === "puzzle" ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 pt-2 sm:flex-row sm:gap-5">
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-[var(--preview-panel)] p-2">
            {board.map((tile, idx) =>
              tile === 0 ? (
                <div
                  key="blank"
                  aria-label="Empty slot"
                  className="h-12 w-12 rounded-lg border border-dashed border-teal/40 bg-[var(--subtle-bg)] sm:h-14 sm:w-14"
                />
              ) : (
                <button
                  key={tile}
                  type="button"
                  onClick={() => handleTileClick(idx)}
                  disabled={solving}
                  className="grid h-12 w-12 place-items-center rounded-lg border border-accent/30 bg-[linear-gradient(135deg,rgba(34,211,238,0.22),rgba(59,130,246,0.1))] font-mono text-base font-semibold text-foreground transition hover:border-accent hover:bg-accent/25 disabled:opacity-60 sm:h-14 sm:w-14"
                >
                  {tile}
                </button>
              ),
            )}
          </div>
          <div className="flex max-w-[11.5rem] flex-col gap-2 text-center sm:text-left">
            <p className="font-mono text-[11px] leading-snug text-teal">{status}</p>
            <div className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
              <button
                type="button"
                onClick={handleSolve}
                disabled={solving || isSolved}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 font-mono text-[10px] font-medium text-accent-strong transition hover:bg-accent/25 disabled:opacity-45"
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" /> Solve BFS
              </button>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--subtle-bg)] px-3 py-1.5 font-mono text-[10px] text-muted transition hover:border-accent/40 hover:text-foreground"
              >
                <Shuffle className="h-3 w-3" aria-hidden="true" /> Shuffle
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-between gap-2 pt-3">
          <div className="grid grid-cols-2 gap-2.5">
            {(["A", "B"] as const).map((room) => {
              const active = agent === room;
              const dirty = rooms[room];
              return (
                <div
                  key={room}
                  className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center transition-colors ${
                    active ? "border-accent/60 bg-accent/10" : "border-border bg-[var(--subtle-bg)]"
                  }`}
                >
                  <span className="font-mono text-xs font-semibold">Room {room}</span>
                  <span
                    className={`mt-1 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      dirty ? "bg-amber-500/15 text-amber-500" : "bg-teal/15 text-teal"
                    }`}
                  >
                    {dirty ? "Dirty" : "Clean"}
                  </span>
                  <span className="mt-1.5 font-mono text-[10px] text-accent-strong">
                    {active ? "● Agent here" : "\u00A0"}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={stepVacuum}
                className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 font-mono text-[10px] font-medium text-accent-strong hover:bg-accent/25"
              >
                <Play className="h-3 w-3" aria-hidden="true" /> Step Agent
              </button>
              <button
                type="button"
                onClick={resetVacuum}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-[var(--subtle-bg)] px-3 py-1 font-mono text-[10px] text-muted hover:text-foreground"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset
              </button>
            </div>
            <span className="font-mono text-[11px] text-teal">Score: {score}</span>
          </div>
          <ul className="space-y-0.5 overflow-hidden rounded-lg border border-border bg-[var(--preview-panel)] px-2.5 py-2 font-mono text-[10px] text-muted">
            {log.map((entry, idx) => (
              <li key={`${idx}-${entry}`} className={idx === 0 ? "text-foreground" : "opacity-65"}>
                &gt; {entry}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
