"use client";

import { ChevronLeft, ChevronRight, Pause, Play, Route, Shuffle, SkipForward, Square, Timer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PuzzleBoard } from "@/components/lab/boards";
import { EffortChart } from "@/components/studio/effort-chart";
import { NotebookNote } from "@/components/studio/notebook-note";
import { anchor, Stage } from "@/components/world/stage";
import { applyMove, isGoal, isSolvable, legalMoves, manhattan, moveForTile, shuffle, solveAStar, solveBfs, traceSearch, type Board, type SearchMethod } from "@/lib/algorithms/puzzle";
import { DOME, pictureOf, type TreePicture } from "@/lib/algorithms/tree-picture";
import { milliseconds, timeCall } from "@/lib/measure";

const START: Board = [1, 3, 6, 5, 0, 2, 4, 7, 8];
const LIMIT = 1500;
const METHODS: Record<SearchMethod, { name: string; solve: typeof solveBfs; about: string }> = {
  bfs: { name: "Breadth-first", solve: solveBfs, about: "Opens every board one move away, then every board two moves away. The first solution it meets is a shortest one, but it has to open almost everything nearer than the goal." },
  astar: { name: "A*", solve: solveAStar, about: "Always opens the board with the smallest sum of moves made and moves still needed at least. The answer is just as short, and far fewer boards are opened." },
};
const LENGTHS = [
  { name: "Near the goal", steps: 7 },
  { name: "Further", steps: 14 },
  { name: "Far away", steps: 26 },
];
const SPEEDS = [
  { id: "slow", name: "Slow", seconds: 0 },
  { id: "normal", name: "Normal", seconds: 9 },
  { id: "fast", name: "Fast", seconds: 3 },
] as const;
type Speed = (typeof SPEEDS)[number]["id"];

const tuple = (board: Board) => `(${board.join(", ")})`;
const inversions = (board: Board) => {
  const tiles = board.filter(Boolean);
  return tiles.reduce((sum, tile, i) => sum + tiles.slice(i + 1).filter((later) => later < tile).length, 0);
};

/** The same tree seen from above, for when the 3D scene is not drawing. */
function TreeStill({ tree, step, solved }: { tree: TreePicture; step: number; solved: boolean }) {
  const at = (i: number) => `${(50 + (tree.positions[i * 3] / DOME.radius) * 44).toFixed(1)} ${(50 + (tree.positions[i * 3 + 2] / DOME.radius) * 44).toFixed(1)}`;
  let [links, waiting, opened, path] = ["", "", "", ""];
  for (let i = 0; i < tree.count; i++) {
    if (tree.born[i] >= step + 0.5) continue;
    if (tree.parents[i] >= 0) {
      const link = `M${at(tree.parents[i])}L${at(i)}`;
      links += link;
      if (tree.onPath[i]) path += link;
    }
    if (tree.opened[i] <= step) opened += `M${at(i)}h0`;
    else waiting += `M${at(i)}h0`;
  }
  return (
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={links} stroke="var(--line-strong)" strokeWidth="0.15" />
      <path d={waiting} stroke="var(--violet)" strokeWidth="0.9" />
      <path d={opened} stroke="var(--accent)" strokeWidth="1.1" />
      {solved ? <path d={path} stroke="var(--foreground)" strokeWidth="0.7" /> : null}
    </svg>
  );
}

type Timing = { bfs: { ms: number; runs: number; opened: number }; astar: { ms: number; runs: number; opened: number }; moves: number };

/** The 8-puzzle notebook as something to watch: every number on this page is worked out here, from a real search. */
export function SearchStudio() {
  const [start, setStart] = useState<Board>(START);
  const [method, setMethod] = useState<SearchMethod>("bfs");
  const [stage, setStage] = useState<"ready" | "searching" | "solution">("ready");
  const [step, setStep] = useState(0);
  const [move, setMove] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("normal");
  const [timing, setTiming] = useState<Timing | null>(null);
  const [note, setNote] = useState("Slide a tile, or run a search to see how it thinks.");

  const trace = useMemo(() => traceSearch(start, method, LIMIT), [start, method]);
  const tree = useMemo(() => pictureOf(trace), [trace]);
  const solvable = isSolvable(start);
  const lastStep = Math.max(0, trace.order.length - 1);
  const lastMove = Math.max(0, trace.path.length - 1);
  const atEnd = stage === "solution" ? move >= lastMove : step >= lastStep;

  const node = trace.nodes[trace.order[step]];
  const board = stage === "searching" && node ? node.board : stage === "solution" ? trace.nodes[trace.path[move]].board : start;

  useEffect(() => {
    if (!playing) return;
    const slow = speed === "slow";
    const wait = stage === "solution" ? 460 : slow ? 420 : 40;
    const jump = stage === "solution" || slow ? 1 : Math.max(1, Math.round(lastStep / (SPEEDS.find((item) => item.id === speed)!.seconds * 25)));
    const timer = window.setTimeout(() => {
      if (atEnd) return setPlaying(false);
      if (stage === "solution") setMove(move + 1);
      else setStep(Math.min(lastStep, step + jump));
    }, wait);
    return () => window.clearTimeout(timer);
  }, [playing, stage, step, move, speed, atEnd, lastStep]);

  const begin = (next: Board, text: string) => {
    setStart(next);
    setStage("ready");
    setStep(0);
    setMove(0);
    setPlaying(false);
    setTiming(null);
    setNote(text);
  };
  const slide = (index: number) => {
    const legal = moveForTile(board, index);
    if (!legal) return;
    const next = applyMove(board, legal);
    begin(next, isGoal(next) ? "Solved by hand." : `Tile ${board[index]} moved. At least ${manhattan(next)} moves to go.`);
  };
  const run = (chosen: SearchMethod) => {
    setMethod(chosen);
    if (!solvable) return setNote("This board has an odd number of inversions, so no sequence of moves can solve it. The check is done before any search.");
    if (isGoal(start)) return setNote("This board is already solved. Shuffle it first.");
    setStage("searching");
    setStep(0);
    setMove(0);
    setPlaying(true);
  };
  const swapTwo = () => {
    const next = [...start];
    const [a, b] = [next.findIndex((tile) => tile !== 0), next.findLastIndex((tile) => tile !== 0)];
    [next[a], next[b]] = [next[b], next[a]];
    begin(next, isSolvable(next) ? "Two tiles were swapped back. This board can be solved again." : "Two tiles were swapped, which no legal move can do. Try to solve it.");
  };
  const measure = () => {
    if (!solvable) return;
    const bfs = solveBfs(start);
    const astar = solveAStar(start);
    setTiming({ bfs: { ...timeCall(() => solveBfs(start)), opened: bfs.expanded }, astar: { ...timeCall(() => solveAStar(start)), opened: astar.expanded }, moves: bfs.moves.length });
  };

  const fresh = node ? trace.nodes.filter((item) => item.parent === trace.order[step]).length : 0;
  const words = !solvable || stage === "ready"
    ? note
    : stage === "solution"
      ? move === lastMove
        ? `Solved in ${lastMove} moves, the fewest possible.`
        : `Move ${move + 1} of ${lastMove}: the gap goes ${trace.nodes[trace.path[move + 1]].move!.toLowerCase()}.`
      : isGoal(node.board)
        ? `Board ${step + 1} is the goal, ${node.depth} moves from the start. The search stops here.`
        : method === "bfs"
          ? `Opened board ${step + 1}, ${node.depth} moves from the start. It is not the goal, so its ${fresh} new ${fresh === 1 ? "neighbour joins" : "neighbours join"} the back of the queue.`
          : `Opened board ${step + 1}. ${node.depth} moves made plus at least ${manhattan(node.board)} to go is ${node.depth + manhattan(node.board)}, the smallest sum waiting. It adds ${fresh} new ${fresh === 1 ? "board" : "boards"}.`;
  const count = stage === "solution" ? lastMove : lastStep;
  const value = stage === "solution" ? move : step;
  const seek = (next: number) => {
    setPlaying(false);
    const at = Math.max(0, Math.min(count, next));
    if (stage === "solution") setMove(at);
    else setStep(at);
  };

  return (
    <div className="@container p-4 sm:p-7">
      <div className="grid gap-x-10 gap-y-7 @4xl:grid-cols-[17rem_minmax(0,1fr)]">
        <div className="@max-4xl:grid @max-4xl:gap-6 @xl:@max-4xl:grid-cols-[17rem_1fr]">
          <div>
            <PuzzleBoard board={board} onSlide={stage === "searching" ? undefined : slide} label={stage === "searching" ? `Board ${step + 1}, now open` : "8-puzzle board"} />
            <p className="mt-2 text-[13px] text-muted">{stage === "searching" ? `Showing board ${step + 1} of the search` : stage === "solution" ? "Playing the solution" : "Your board. Tiles next to the gap can move."}</p>
          </div>
          <div>
            <dl className="mt-4 divide-y divide-line border-y border-line text-sm @xl:@max-4xl:mt-0">
              {[
                ["State", <code key="state" className="text-[13px]">{tuple(board)}</code>],
                ["Inversions", `${inversions(board)}, ${solvable ? "even: solvable" : "odd: impossible"}`],
                ["Estimate left", `${manhattan(board)} moves`],
                ["Legal moves", legalMoves(board).join(", ")],
              ].map(([name, content]) => (
                <div key={String(name)} className="grid grid-cols-[6.2rem_1fr] gap-2 py-2">
                  <dt className="text-muted">{name}</dt>
                  <dd className="tabular-nums">{content}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-muted">Shuffle a board that is</p>
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="New board">
              {LENGTHS.map((item) => (
                <button key={item.name} type="button" className="choice" onClick={() => begin(shuffle(item.steps), `Shuffled ${item.steps} steps backwards from the goal, so it can be solved.`)}>
                  <Shuffle className="size-3.5" aria-hidden="true" /> {item.name}
                </button>
              ))}
              <button type="button" className="choice" onClick={swapTwo}>
                Swap two tiles
              </button>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(METHODS) as SearchMethod[]).map((id) => (
              <button key={id} type="button" className={`btn ${method === id ? "btn-solid" : "btn-line"}`} aria-pressed={method === id} onClick={() => run(id)}>
                Run {METHODS[id].name}
              </button>
            ))}
            <div className="flex gap-1.5 @xl:ml-auto" role="group" aria-label="Playback speed">
              {SPEEDS.map((item) => (
                <button key={item.id} type="button" className="choice" aria-pressed={speed === item.id} onClick={() => setSpeed(item.id)}>
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 max-w-3xl leading-7 text-muted">{METHODS[method].about}</p>

          <Stage
            scene="searchtree"
            quiet
            state={{ tree, step: stage === "ready" ? 0 : step, solved: stage === "solution" }}
            still={tree.count ? <TreeStill tree={tree} step={stage === "ready" ? 0 : step} solved={stage === "solution"} /> : null}
            className="mt-4 h-[19rem] cursor-grab overflow-clip! rounded-xl border border-line @xl:h-[24rem] @4xl:h-[27rem]"
          >
            <span {...anchor("n:start", 50, 44)} className="node-label pointer-events-none">
              Start
            </span>
            {stage === "solution" ? (
              <span {...anchor("n:goal", 50, 88)} className="node-label pointer-events-none" data-active>
                Goal
              </span>
            ) : null}
            <ul className="absolute bottom-3 left-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
              <li className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-accent" aria-hidden="true" /> Opened
              </li>
              <li className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-violet" aria-hidden="true" /> Waiting
              </li>
            </ul>
          </Stage>

          <div className="mt-4 flex items-center gap-2">
            <button type="button" className="btn btn-line btn-small btn-icon" disabled={stage === "ready" || value === 0} onClick={() => seek(value - 1)} aria-label="Step back">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-line btn-small btn-icon"
              disabled={stage === "ready"}
              onClick={() => {
                if (atEnd) seek(0);
                setPlaying(atEnd || !playing);
              }}
              aria-label={playing && !atEnd ? "Pause" : atEnd && stage !== "ready" ? "Play again" : "Play"}
            >
              {playing && !atEnd ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
            </button>
            <button type="button" className="btn btn-line btn-small btn-icon" disabled={stage === "ready" || atEnd} onClick={() => seek(value + 1)} aria-label="Step forward">
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
            <input type="range" min={0} max={count || 1} value={stage === "ready" ? 0 : value} disabled={stage === "ready"} onChange={(event) => seek(Number(event.target.value))} aria-label={stage === "solution" ? "Move in the solution" : "Board in the order opened"} className="h-8 min-w-0 flex-1 accent-(--accent)" />
            <button type="button" className="btn btn-line btn-small btn-icon" disabled={stage === "ready" || atEnd} onClick={() => seek(count)} aria-label="Go to the end">
              <SkipForward className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 grid gap-x-8 gap-y-4 @2xl:grid-cols-[1fr_auto]">
            <p role="status" className="min-h-14 leading-7">
              {words}
            </p>
            <dl className="flex gap-6 text-sm tabular-nums">
              {[
                ["Opened", stage === "ready" ? 0 : step + 1],
                ["Waiting", stage === "ready" ? 0 : (trace.waiting[step] ?? 0)],
                ["Depth", stage === "ready" ? 0 : (node?.depth ?? 0)],
              ].map(([name, content]) => (
                <div key={name} className="min-w-14">
                  <dt className="text-muted">{name}</dt>
                  <dd className="title text-xl">{content}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-wrap gap-2">
            {stage === "searching" && trace.complete && atEnd ? (
              <button
                type="button"
                className="btn btn-solid"
                onClick={() => {
                  setStage("solution");
                  setMove(0);
                  setPlaying(true);
                }}
              >
                <Route className="size-4" aria-hidden="true" /> Play the solution
              </button>
            ) : null}
            {stage !== "ready" ? (
              <button type="button" className="btn btn-line" onClick={() => begin(start, "Back to your board.")}>
                <Square className="size-3.5" aria-hidden="true" /> Stop and return to my board
              </button>
            ) : null}
          </div>
          {stage === "searching" && atEnd && !trace.complete ? <p className="mt-3 text-sm leading-6 text-muted">The recording stops once the search has met {LIMIT.toLocaleString("en-US")} boards, so the picture stays readable. The full search goes on. Measure it below, or shuffle a nearer board.</p> : null}
        </div>
      </div>

      <section aria-labelledby="measure-title" className="mt-12 border-t border-line pt-8">
        <h3 id="measure-title" className="title text-xl">
          Measure it on this device
        </h3>
        <p className="mt-2 max-w-2xl leading-7 text-muted">Runs both searches on the board above, many times, and shows the median. Times depend on your device and on what else it is doing.</p>
        <button type="button" className="btn btn-line btn-small mt-4" onClick={measure} disabled={!solvable || isGoal(start)}>
          <Timer className="size-4" aria-hidden="true" /> {timing ? "Measure again" : "Measure both searches"}
        </button>
        <div aria-live="polite">
          {timing ? (
            <table className="mt-4 w-full max-w-2xl text-left text-sm tabular-nums">
              <caption className="sr-only">Measured on this device</caption>
              <thead className="text-muted">
                <tr className="border-b border-line-strong">
                  <th className="py-2 font-normal">Search</th>
                  <th className="py-2 text-right font-normal">Moves</th>
                  <th className="py-2 text-right font-normal">Boards opened</th>
                  <th className="py-2 text-right font-normal">Median time</th>
                  <th className="py-2 text-right font-normal @max-md:hidden">Runs</th>
                </tr>
              </thead>
              <tbody>
                {(["bfs", "astar"] as const).map((id) => (
                  <tr key={id} className="border-b border-line">
                    <th scope="row" className="py-2 font-medium">
                      {METHODS[id].name}
                    </th>
                    <td className="py-2 text-right">{timing.moves}</td>
                    <td className="py-2 text-right">{timing[id].opened.toLocaleString("en-US")}</td>
                    <td className="py-2 text-right">{milliseconds(timing[id].ms)}</td>
                    <td className="py-2 text-right text-muted @max-md:hidden">{timing[id].runs.toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : null}
        </div>
      </section>

      <div className="mt-12 border-t border-line pt-8">
        <EffortChart />
      </div>
      <div className="mt-12 border-t border-line pt-8">
        <NotebookNote />
      </div>
    </div>
  );
}
